import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AdminRequest {
  action: 'get_dashboard' | 'get_withdrawals' | 'process_withdrawal' | 'get_users' | 'resolve_prediction';
  withdrawal_id?: string;
  status?: string;
  prediction_id?: string;
  result?: string;
  admin_telegram_id?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { action, withdrawal_id, status, prediction_id, result, admin_telegram_id }: AdminRequest = await req.json()

    // Verify admin access (in production, implement proper JWT verification)
    if (admin_telegram_id) {
      const { data: adminUser } = await supabaseClient
        .from('admin_users')
        .select('*')
        .eq('telegram_id', admin_telegram_id)
        .single()

      if (!adminUser) {
        throw new Error('Unauthorized: Admin access required')
      }
    }

    switch (action) {
      case 'get_dashboard':
        // Get platform statistics
        const [usersResult, withdrawalsResult, predictionsResult, betsResult] = await Promise.all([
          supabaseClient.from('users').select('*', { count: 'exact', head: true }),
          supabaseClient.from('withdrawals').select('*', { count: 'exact', head: true }),
          supabaseClient.from('predictions').select('*', { count: 'exact', head: true }),
          supabaseClient.from('bets').select('*', { count: 'exact', head: true })
        ])

        const { data: pendingWithdrawals } = await supabaseClient
          .from('withdrawals')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending')

        const { data: totalVolume } = await supabaseClient
          .from('bets')
          .select('amount')

        const volume = totalVolume?.reduce((sum, bet) => sum + parseFloat(bet.amount), 0) || 0

        return new Response(
          JSON.stringify({
            success: true,
            dashboard: {
              total_users: usersResult.count || 0,
              total_withdrawals: withdrawalsResult.count || 0,
              pending_withdrawals: pendingWithdrawals?.length || 0,
              total_predictions: predictionsResult.count || 0,
              total_bets: betsResult.count || 0,
              total_volume: volume.toFixed(2)
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'get_withdrawals':
        // Get all withdrawal requests
        const { data: withdrawals, error: withdrawalsError } = await supabaseClient
          .from('withdrawals')
          .select(`
            *,
            users!inner(telegram_id, username)
          `)
          .order('created_at', { ascending: false })

        if (withdrawalsError) throw withdrawalsError

        return new Response(
          JSON.stringify({
            success: true,
            withdrawals
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'process_withdrawal':
        // Process withdrawal request (approve/reject)
        if (!withdrawal_id || !status) {
          throw new Error('Withdrawal ID and status required')
        }

        const { data: withdrawal, error: withdrawalError } = await supabaseClient
          .from('withdrawals')
          .update({
            status,
            processed_at: new Date().toISOString()
          })
          .eq('id', withdrawal_id)
          .select()
          .single()

        if (withdrawalError) throw withdrawalError

        // If rejected, refund user balance
        if (status === 'rejected') {
          const { error: refundError } = await supabaseClient
            .from('users')
            .update({
              usdt_balance: supabaseClient.raw(`usdt_balance + ${withdrawal.amount * 1000}`)
            })
            .eq('id', withdrawal.user_id)

          if (refundError) throw refundError
        }

        return new Response(
          JSON.stringify({
            success: true,
            withdrawal,
            message: `Withdrawal ${status} successfully`
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'get_users':
        // Get all users for management
        const { data: users, error: usersError } = await supabaseClient
          .from('users')
          .select('*')
          .order('total_points', { ascending: false })
          .limit(100)

        if (usersError) throw usersError

        return new Response(
          JSON.stringify({
            success: true,
            users
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'resolve_prediction':
        // Resolve a prediction market
        if (!prediction_id || !result) {
          throw new Error('Prediction ID and result required')
        }

        // Update prediction status
        const { data: prediction, error: predictionError } = await supabaseClient
          .from('predictions')
          .update({
            status: 'resolved',
            result,
            updated_at: new Date().toISOString()
          })
          .eq('id', prediction_id)
          .select()
          .single()

        if (predictionError) throw predictionError

        // Get all active bets for this prediction
        const { data: bets, error: betsError } = await supabaseClient
          .from('bets')
          .select('*')
          .eq('prediction_id', prediction_id)
          .eq('status', 'active')

        if (betsError) throw betsError

        // Process payouts
        let totalPayouts = 0
        for (const bet of bets) {
          const won = bet.side === result
          const newStatus = won ? 'won' : 'lost'

          // Update bet status
          await supabaseClient
            .from('bets')
            .update({ status: newStatus })
            .eq('id', bet.id)

          // If won, add winnings to user balance
          if (won) {
            await supabaseClient
              .from('users')
              .update({
                ton_balance: supabaseClient.raw(`ton_balance + ${bet.potential_win}`)
              })
              .eq('id', bet.user_id)

            totalPayouts += parseFloat(bet.potential_win)
          }
        }

        return new Response(
          JSON.stringify({
            success: true,
            prediction,
            bets_processed: bets.length,
            total_payouts: totalPayouts.toFixed(4),
            message: 'Prediction resolved successfully'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      default:
        throw new Error('Invalid action')
    }

  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})