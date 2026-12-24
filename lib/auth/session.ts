import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";

export async function getCurrentUserWithProfile(): Promise<{
  userId: string | null;
  email: string | null;
  role: UserRole | null;
  profile: Profile | null;
}> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, email: null, role: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const typedProfile = profile as Profile | null;

  return {
    userId: user.id,
    email: user.email ?? null,
    role: typedProfile?.role ?? "client",
    profile: typedProfile,
  };
}
