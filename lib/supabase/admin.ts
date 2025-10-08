import { createClient } from "@supabase/supabase-js"

/**
 * Creates a Supabase admin client using the service role key.
 * This client bypasses Row Level Security (RLS) policies and should
 * only be used for server-side admin operations.
 *
 * SECURITY WARNING: Never expose this client to the browser or client-side code.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Using service role key to bypass RLS
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
