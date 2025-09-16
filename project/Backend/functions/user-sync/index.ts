const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface UserSyncRequest {
  action: 'sync' | 'get' | 'update';
  telegram_id: string;
  user_data?: any;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const { action, telegram_id, user_data }: UserSyncRequest = await req.json()

    if (!telegram_id) {
      throw new Error('Telegram ID is required')
    }

    // Create Supabase client using fetch
    const supabaseHeaders = {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    }

    switch (action) {
      case 'get':
        // Get user data
        const getUserResponse = await fetch(`${supabaseUrl}/rest/v1/users?telegram_id=eq.${telegram_id}&select=*`, {
          method: 'GET',
          headers: supabaseHeaders
        })

        if (!getUserResponse.ok) {
          throw new Error(`Failed to fetch user: ${getUserResponse.statusText}`)
        }

        const users = await getUserResponse.json()
        const user = users[0]

        if (!user) {
          // Create new user if doesn't exist
          const newUser = {
            telegram_id,
            username: `BearMiner${Math.random().toString(36).substr(2, 6)}`,
            level: 1,
            energy: 1000,
            max_energy: 1000,
            points: 25000,
            total_points: 25000,
            referrals: 0,
            wallet_address: null,
            ton_balance: 10, // Starting TON for betting
            usdt_balance: 0,
            last_claim: new Date().toISOString(),
            streak: 0,
            spin_count: 8,
            ads_watched_energy: 0,
            ads_watched_points: 0,
            ads_watched_usdt: 0,
            subscription_type: 'none',
            referral_code: `BEAR${Math.random().toString(36).substr(2, 6).toUpperCase()}`
          }

          const createUserResponse = await fetch(`${supabaseUrl}/rest/v1/users`, {
            method: 'POST',
            headers: supabaseHeaders,
            body: JSON.stringify(newUser)
          })

          if (!createUserResponse.ok) {
            throw new Error(`Failed to create user: ${createUserResponse.statusText}`)
          }

          const createdUsers = await createUserResponse.json()
          const createdUser = createdUsers[0]

          return new Response(
            JSON.stringify({
              success: true,
              user: createdUser,
              is_new_user: true
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({
            success: true,
            user,
            is_new_user: false
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'update':
        // Update user data
        if (!user_data) {
          throw new Error('User data is required for update')
        }

        const updateData = {
          ...user_data,
          updated_at: new Date().toISOString()
        }

        const updateResponse = await fetch(`${supabaseUrl}/rest/v1/users?telegram_id=eq.${telegram_id}`, {
          method: 'PATCH',
          headers: supabaseHeaders,
          body: JSON.stringify(updateData)
        })

        if (!updateResponse.ok) {
          throw new Error(`Failed to update user: ${updateResponse.statusText}`)
        }

        const updatedUsers = await updateResponse.json()
        const updatedUser = updatedUsers[0]

        return new Response(
          JSON.stringify({
            success: true,
            user: updatedUser,
            message: 'User data updated successfully'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      case 'sync':
        // Sync user data (get latest and return)
        const syncResponse = await fetch(`${supabaseUrl}/rest/v1/users?telegram_id=eq.${telegram_id}&select=*`, {
          method: 'GET',
          headers: supabaseHeaders
        })

        if (!syncResponse.ok) {
          throw new Error(`Failed to sync user: ${syncResponse.statusText}`)
        }

        const syncUsers = await syncResponse.json()
        const syncUser = syncUsers[0]

        if (!syncUser) {
          throw new Error('User not found')
        }

        // Get user's recent activity
        const [withdrawalsResponse, betsResponse] = await Promise.all([
          fetch(`${supabaseUrl}/rest/v1/withdrawals?user_id=eq.${syncUser.id}&select=*&order=created_at.desc&limit=5`, {
            method: 'GET',
            headers: supabaseHeaders
          }),
          fetch(`${supabaseUrl}/rest/v1/bets?user_id=eq.${syncUser.id}&select=*,predictions(title)&order=created_at.desc&limit=5`, {
            method: 'GET',
            headers: supabaseHeaders
          })
        ])

        const withdrawals = withdrawalsResponse.ok ? await withdrawalsResponse.json() : []
        const bets = betsResponse.ok ? await betsResponse.json() : []

        return new Response(
          JSON.stringify({
            success: true,
            user: syncUser,
            recent_withdrawals: withdrawals,
            recent_bets: bets,
            sync_timestamp: new Date().toISOString()
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      default:
        throw new Error('Invalid action')
    }

  } catch (error) {
    console.error('Edge function error:', error)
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