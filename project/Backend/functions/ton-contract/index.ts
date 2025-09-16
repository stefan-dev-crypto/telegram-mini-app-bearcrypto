import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ContractRequest {
  action: 'deploy' | 'bet' | 'resolve' | 'claim';
  predictionId?: string;
  amount?: number;
  side?: 'yes' | 'no';
  outcome?: boolean;
  userTelegramId?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { action, predictionId, amount, side, outcome, userTelegramId }: ContractRequest = await req.json()

    switch (action) {
      case 'deploy':
        // Deploy a new prediction contract
        if (!predictionId) {
          throw new Error('Prediction ID required for deployment')
        }

        // In a real implementation, this would deploy a TON smart contract
        // For now, we'll just mark the prediction as having a contract
        const { data: prediction, error: predictionError } = await supabaseClient
          .from('predictions')
          .update({ 
            contract_address: `EQC${Math.random().toString(36).substr(2, 40)}`, // Mock contract address
            contract_deployed: true 
          })
          .eq('id', predictionId)
          .select()
          .single()

        if (predictionError) throw predictionError

        return new Response(
          JSON.stringify({
            success: true,
            contractAddress: prediction.contract_address,
            message: 'Contract deployed successfully'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'bet':
        // Place a bet on the smart contract
        if (!predictionId || !amount || !side || !userTelegramId) {
          throw new Error('Missing required parameters for betting')
        }

        // Get user data
        const { data: user, error: userError } = await supabaseClient
          .from('users')
          .select('*')
          .eq('telegram_id', userTelegramId)
          .single()

        if (userError) throw userError

        // Check if user has enough balance
        if (user.ton_balance < amount) {
          throw new Error('Insufficient TON balance')
        }

        // In a real implementation, this would interact with the TON smart contract
        // For now, we'll simulate the contract interaction
        const contractResult = {
          success: true,
          transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
          gasUsed: 0.001 // TON gas fee
        }

        if (contractResult.success) {
          // Update user balance
          const { error: updateError } = await supabaseClient
            .from('users')
            .update({ 
              ton_balance: user.ton_balance - amount - contractResult.gasUsed 
            })
            .eq('id', user.id)

          if (updateError) throw updateError

          return new Response(
            JSON.stringify({
              success: true,
              transactionHash: contractResult.transactionHash,
              gasUsed: contractResult.gasUsed,
              newBalance: user.ton_balance - amount - contractResult.gasUsed
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        } else {
          throw new Error('Smart contract transaction failed')
        }

      case 'resolve':
        // Resolve a prediction on the smart contract
        if (!predictionId || outcome === undefined) {
          throw new Error('Missing required parameters for resolution')
        }

        // In a real implementation, this would call the smart contract's resolve function
        // For now, we'll update the prediction in the database
        const { error: resolveError } = await supabaseClient
          .from('predictions')
          .update({ 
            status: 'resolved',
            result: outcome ? 'yes' : 'no',
            resolved_at: new Date().toISOString()
          })
          .eq('id', predictionId)

        if (resolveError) throw resolveError

        // Update all bets for this prediction
        const { data: bets, error: betsError } = await supabaseClient
          .from('bets')
          .select('*')
          .eq('prediction_id', predictionId)
          .eq('status', 'active')

        if (betsError) throw betsError

        // Process payouts
        for (const bet of bets) {
          const won = (outcome && bet.side === 'yes') || (!outcome && bet.side === 'no')
          const newStatus = won ? 'won' : 'lost'
          
          // Update bet status
          await supabaseClient
            .from('bets')
            .update({ status: newStatus })
            .eq('id', bet.id)

          // If won, add winnings to user balance
          if (won) {
            const { data: betUser } = await supabaseClient
              .from('users')
              .select('ton_balance')
              .eq('id', bet.user_id)
              .single()

            if (betUser) {
              await supabaseClient
                .from('users')
                .update({ 
                  ton_balance: betUser.ton_balance + bet.potential_win 
                })
                .eq('id', bet.user_id)
            }
          }
        }

        return new Response(
          JSON.stringify({
            success: true,
            message: 'Prediction resolved successfully',
            outcome: outcome ? 'yes' : 'no',
            betsProcessed: bets.length
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'claim':
        // Claim winnings from a resolved prediction
        if (!predictionId || !userTelegramId) {
          throw new Error('Missing required parameters for claiming')
        }

        // Get user's winning bets for this prediction
        const { data: winningBets, error: winningBetsError } = await supabaseClient
          .from('bets')
          .select('*')
          .eq('prediction_id', predictionId)
          .eq('status', 'won')
          .eq('user_id', (
            await supabaseClient
              .from('users')
              .select('id')
              .eq('telegram_id', userTelegramId)
              .single()
          ).data?.id)

        if (winningBetsError) throw winningBetsError

        if (winningBets.length === 0) {
          throw new Error('No winning bets to claim')
        }

        const totalWinnings = winningBets.reduce((sum, bet) => sum + bet.potential_win, 0)

        // In a real implementation, this would claim from the smart contract
        // For now, we'll just mark the bets as claimed
        for (const bet of winningBets) {
          await supabaseClient
            .from('bets')
            .update({ status: 'claimed' })
            .eq('id', bet.id)
        }

        return new Response(
          JSON.stringify({
            success: true,
            totalWinnings,
            betsClaimed: winningBets.length,
            message: 'Winnings claimed successfully'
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