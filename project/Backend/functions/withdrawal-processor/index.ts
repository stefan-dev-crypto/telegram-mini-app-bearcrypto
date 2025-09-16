import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface WithdrawalRequest {
  action: 'request' | 'status' | 'history';
  user_telegram_id: string;
  amount?: number;
  currency?: string;
  wallet_address?: string;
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

    const { action, user_telegram_id, amount, currency, wallet_address }: WithdrawalRequest = await req.json()

    if (!user_telegram_id) {
      throw new Error('User Telegram ID is required')
    }

    // Get user data
    const { data: user, error: userError } = await supabaseClient
      .from('users')
      .select('*')
      .eq('telegram_id', user_telegram_id)
      .single()

    if (userError) {
      throw new Error('User not found')
    }

    switch (action) {
      case 'request':
        // Create withdrawal request
        if (!amount || !currency || !wallet_address) {
          throw new Error('Amount, currency, and wallet address are required')
        }

        // Validate minimum withdrawal amount
        if (currency === 'USDT' && amount < 1) {
          throw new Error('Minimum USDT withdrawal is $1.00')
        }

        if (currency === 'TON' && amount < 0.1) {
          throw new Error('Minimum TON withdrawal is 0.1 TON')
        }

        // Check user balance
        const availableBalance = currency === 'USDT' 
          ? user.usdt_balance / 1000  // Convert points to USDT
          : user.ton_balance

        if (availableBalance < amount) {
          throw new Error(`Insufficient ${currency} balance. Available: ${availableBalance.toFixed(currency === 'USDT' ? 2 : 4)} ${currency}`)
        }

        // Create withdrawal request
        const { data: withdrawal, error: withdrawalError } = await supabaseClient
          .from('withdrawals')
          .insert({
            user_id: user.id,
            amount,
            currency,
            wallet_address,
            status: 'pending'
          })
          .select()
          .single()

        if (withdrawalError) throw withdrawalError

        // Deduct from user balance immediately (will be refunded if rejected)
        const balanceUpdate = currency === 'USDT' 
          ? { usdt_balance: user.usdt_balance - (amount * 1000) }
          : { ton_balance: user.ton_balance - amount }

        const { error: balanceError } = await supabaseClient
          .from('users')
          .update(balanceUpdate)
          .eq('id', user.id)

        if (balanceError) {
          // Rollback withdrawal if balance update fails
          await supabaseClient
            .from('withdrawals')
            .delete()
            .eq('id', withdrawal.id)
          
          throw new Error('Failed to update balance')
        }

        return new Response(
          JSON.stringify({
            success: true,
            withdrawal_id: withdrawal.id,
            amount,
            currency,
            status: 'pending',
            estimated_processing: '24-48 hours',
            message: 'Withdrawal request submitted successfully'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'status':
        // Get withdrawal status
        const { data: withdrawals, error: statusError } = await supabaseClient
          .from('withdrawals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10)

        if (statusError) throw statusError

        return new Response(
          JSON.stringify({
            success: true,
            withdrawals
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'history':
        // Get withdrawal history
        const { data: history, error: historyError } = await supabaseClient
          .from('withdrawals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (historyError) throw historyError

        return new Response(
          JSON.stringify({
            success: true,
            history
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