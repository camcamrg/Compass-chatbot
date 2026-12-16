import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { serverEnv } from "@/lib/env";

/**
 * Server-side Supabase client (data-source layer — see ADR-0001, ADR-0005).
 *
 * Uses the service-role key, so it MUST stay server-side. The `server-only`
 * import makes the build fail if this module is ever pulled into a client
 * bundle. v1 is login-free (ADR-0003); when auth is added, reads for a signed-
 * in user should move to an anon/RLS client instead of the service role.
 */
let client: SupabaseClient | undefined;

export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    const { supabaseUrl, supabaseServiceRoleKey } = serverEnv();
    client = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
