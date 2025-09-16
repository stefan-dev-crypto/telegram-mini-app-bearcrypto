import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const url = new URL(req.url)
    const limit = parseInt(url.searchParams.get('limit') || '100')
    const userId = url.searchParams.get('user_id')

    if (req.method === 'GET') {
      // Get leaderboard
      const { data: leaderboard, error: leaderboardError } = await supabaseClient
        .from('users')
        .select('id, username, total_points, ton_balance, level, referrals, created_at')
        .order('total_points', { ascending: false })
        .limit(Math.min(limit, 1000)) // Cap at 1000 for performance

      if (leaderboardError) {
        throw new Error('Failed to fetch leaderboard')
      }

      // Add rank to each user
      const leaderboardWithRanks = leaderboard.map((user, index) => ({
        ...user,
        rank: index + 1
      }))

      let userRank = null
      if (userId) {
        // Get specific user's rank
        const { data: userData, error: userError } = await supabaseClient
          .from('users')
          .select('total_points')
          .eq('id', userId)
          .single()

        if (!userError && userData) {
          const { count } = await supabaseClient
            .from('users')
            .select('*', { count: 'exact', head: true })
            .gt('total_points', userData.total_points)

          userRank = (count || 0) + 1
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          leaderboard: leaderboardWithRanks,
          userRank,
          total: leaderboard.length
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Method not allowed
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Method not allowed'
      }),
      { 
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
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