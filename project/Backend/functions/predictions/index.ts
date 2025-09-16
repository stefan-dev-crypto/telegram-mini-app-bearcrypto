import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreatePredictionRequest {
  title: string;
  description?: string;
  end_date: string;
  category?: string;
  featured?: boolean;
  trending?: boolean;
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

    if (req.method === 'GET') {
      // Get predictions
      const url = new URL(req.url)
      const status = url.searchParams.get('status') || 'active'
      const category = url.searchParams.get('category')
      const featured = url.searchParams.get('featured')
      const trending = url.searchParams.get('trending')
      const limit = parseInt(url.searchParams.get('limit') || '50')

      let query = supabaseClient
        .from('predictions')
        .select('*')
        .eq('status', status)
        .order('featured', { ascending: false })
        .order('trending', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)

      if (category) {
        query = query.eq('category', category)
      }

      if (featured === 'true') {
        query = query.eq('featured', true)
      }

      if (trending === 'true') {
        query = query.eq('trending', true)
      }

      const { data: predictions, error } = await query

      if (error) {
        throw new Error('Failed to fetch predictions')
      }

      return new Response(
        JSON.stringify({
          success: true,
          predictions,
          count: predictions.length
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'POST') {
      // Create new prediction
      const { title, description, end_date, category, featured, trending }: CreatePredictionRequest = await req.json()

      // Validate input
      if (!title || !end_date) {
        throw new Error('Title and end_date are required')
      }

      // Validate end_date is in the future
      if (new Date(end_date) <= new Date()) {
        throw new Error('End date must be in the future')
      }

      const { data: prediction, error } = await supabaseClient
        .from('predictions')
        .insert({
          title,
          description: description || '',
          end_date,
          category: category || 'crypto',
          featured: featured || false,
          trending: trending || false,
          yes_price: 0.5000,
          no_price: 0.5000,
          total_pool: 0,
          traders: 0,
          status: 'active'
        })
        .select()
        .single()

      if (error) {
        throw new Error('Failed to create prediction')
      }

      return new Response(
        JSON.stringify({
          success: true,
          prediction,
          message: 'Prediction created successfully'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (req.method === 'PUT') {
      // Update prediction (resolve, etc.)
      const url = new URL(req.url)
      const predictionId = url.searchParams.get('id')
      
      if (!predictionId) {
        throw new Error('Prediction ID is required')
      }

      const updates = await req.json()

      const { data: prediction, error } = await supabaseClient
        .from('predictions')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', predictionId)
        .select()
        .single()

      if (error) {
        throw new Error('Failed to update prediction')
      }

      return new Response(
        JSON.stringify({
          success: true,
          prediction,
          message: 'Prediction updated successfully'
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