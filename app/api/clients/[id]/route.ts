import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session";
import { clientUpdateSchema } from "@/lib/validations/client";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createClient();

  let query = supabase.from("clients").select("*").eq("id", id);
  if (role !== "admin") {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  return NextResponse.json({ data });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = clientUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updatePayload: Record<string, unknown> = {};

  if (parsed.data.name !== undefined) updatePayload.name = parsed.data.name;
  if (parsed.data.email !== undefined) updatePayload.email = parsed.data.email;
  if (parsed.data.phone !== undefined) updatePayload.phone = parsed.data.phone || null;
  if (parsed.data.company !== undefined) updatePayload.company = parsed.data.company || null;
  if (parsed.data.address !== undefined) updatePayload.address = parsed.data.address || null;
  if (parsed.data.status !== undefined) updatePayload.status = parsed.data.status;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    const statusCode = error.code === "23505" ? 409 : 500;
    const message =
      error.code === "23505"
        ? "A client with this email already exists."
        : error.message;
    return NextResponse.json({ error: message }, { status: statusCode });
  }

  if (!data) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  return NextResponse.json({ data });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const { error } = await supabase.from("clients").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
