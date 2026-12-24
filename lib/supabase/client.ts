import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL environment variable. Add it to .env.local."
    );
  }

  if (!anonKey || anonKey === "YOUR_PUBLISHABLE_KEY") {
    throw new Error(
      "Missing or placeholder NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable. Add your Supabase publishable key to .env.local."
    );
  }

  return { url, anonKey };
}

/**
 * Creates a Supabase client for use in Client Components (browser).
 * Uses only the public URL and publishable/anon key — never a service-role key.
 */
export function createClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
