import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface BetRequest {
  prediction_id: string;
  side: 'yes' | 'no';
  amount: number;
  user_telegram_id: string;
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

    const { prediction_id, side, amount, user_telegram_id }: BetRequest = await req.json()

    // Validate input
    if (!prediction_id || !side || !amount || !user_telegram_id) {
      throw new Error('Missing required fields')
    }

    if (amount <= 0) {
      throw new Error('Bet amount must be positive')
    }

    if (!['yes', 'no'].includes(side)) {
      throw new Error('Side must be "yes" or "no"')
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

    // Check if user has enough balance
    if (user.ton_balance < amount) {
      throw new Error('Insufficient TON balance')
    }

    // Get prediction data
    const { data: prediction, error: predictionError } = await supabaseClient
      .from('predictions')
      .select('*')
      .eq('id', prediction_id)
      .eq('status', 'active')
      .single()

    if (predictionError) {
      throw new Error('Prediction not found or not active')
    }

    // Check if prediction hasn't ended
    if (new Date(prediction.end_date) <= new Date()) {
      throw new Error('Prediction has already ended')
    }

    // Calculate potential win based on current prices
    const price = side === 'yes' ? prediction.yes_price : prediction.no_price
    const potential_win = amount / price

    // Start transaction
    const { data: bet, error: betError } = await supabaseClient
      .from('bets')
      .insert({
        user_id: user.id,
        prediction_id,
        side,
        amount,
        potential_win,
        status: 'active'
      })
      .select()
      .single()

    if (betError) {
      throw new Error('Failed to place bet')
    }

    // Update user balance
    const new_balance = user.ton_balance - amount
    const { error: balanceError } = await supabaseClient
      .from('users')
      .update({ ton_balance: new_balance })
      .eq('id', user.id)

    if (balanceError) {
      // Rollback bet if balance update fails
      await supabaseClient
        .from('bets')
        .delete()
        .eq('id', bet.id)
      
      throw new Error('Failed to update balance')
    }

    // The trigger function will automatically update prediction prices and stats

    return new Response(
      JSON.stringify({
        success: true,
        bet,
        new_balance,
        potential_win,
        multiplier,
        creator_fee: creatorFee,
        platform_fee: platformFee,
        message: 'Bet placed successfully'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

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