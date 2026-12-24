import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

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
 * Creates a Supabase client for use in Server Components, Server Actions,
 * and Route Handlers with cookie-based session handling via @supabase/ssr.
 */
export async function createClient(): Promise<SupabaseClient> {
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where cookies cannot be mutated.
          // Session refresh can be handled in middleware when auth is added.
        }
      },
    },
  });
}
