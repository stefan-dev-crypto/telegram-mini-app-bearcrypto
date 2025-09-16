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

    // Create admin_users table if it doesn't exist
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS admin_users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        telegram_id text UNIQUE NOT NULL,
        username text,
        role text NOT NULL DEFAULT 'admin',
        permissions text[] DEFAULT ARRAY[]::text[],
        is_active boolean DEFAULT true,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      );

      -- Enable RLS
      ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

      -- Create policies
      CREATE POLICY IF NOT EXISTS "Service role can manage admin users"
        ON admin_users
        FOR ALL
        TO service_role
        USING (true)
        WITH CHECK (true);

      -- Create Lord_Boffin admin user
      INSERT INTO admin_users (telegram_id, username, role, permissions)
      VALUES (
        '1004008616',
        'Lord_Boffin', 
        'super_admin',
        ARRAY['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics']
      )
      ON CONFLICT (telegram_id) 
      DO UPDATE SET
        role = EXCLUDED.role,
        permissions = EXCLUDED.permissions,
        updated_at = now();
    `;

    const { error } = await supabaseClient.rpc('exec_sql', { sql: createTableSQL });

    if (error) {
      // Fallback: try direct table operations
      const { error: tableError } = await supabaseClient
        .from('admin_users')
        .upsert({
          telegram_id: '1004008616',
          username: 'Lord_Boffin',
          role: 'super_admin',
          permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics']
        }, {
          onConflict: 'telegram_id'
        });

      if (tableError) {
        throw new Error(`Setup failed: ${tableError.message}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Admin user Lord_Boffin created successfully',
        admin: {
          telegram_id: '1004008616',
          username: 'Lord_Boffin',
          role: 'super_admin',
          permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics']
        }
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