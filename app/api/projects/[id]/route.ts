import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session";
import { projectUpdateSchema } from "@/lib/validations/project";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const STATUS_LABELS: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  review: "Review",
  completed: "Completed",
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: Admin access required" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = projectUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const supabase = await createClient();

  // Fetch current project to detect status changes for notifications.
  const { data: existingProject } = await supabase
    .from("projects")
    .select("id, title, status, client_id")
    .eq("id", id)
    .maybeSingle();

  if (!existingProject) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const updatePayload: Record<string, unknown> = {};
  if (parsed.data.client_id !== undefined)
    updatePayload.client_id = parsed.data.client_id;
  if (parsed.data.title !== undefined) updatePayload.title = parsed.data.title;
  if (parsed.data.description !== undefined)
    updatePayload.description = parsed.data.description || null;
  if (parsed.data.status !== undefined)
    updatePayload.status = parsed.data.status;
  if (parsed.data.priority !== undefined)
    updatePayload.priority = parsed.data.priority;
  if (parsed.data.deadline !== undefined)
    updatePayload.deadline = parsed.data.deadline || null;
  if (parsed.data.attachment_url !== undefined)
    updatePayload.attachment_url = parsed.data.attachment_url || null;

  const { data, error } = await supabase
    .from("projects")
    .update(updatePayload)
    .eq("id", id)
    .select("*, clients(id, name, user_id)")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Notify linked client & log activity when project status changes.
  if (
    data &&
    parsed.data.status &&
    parsed.data.status !== existingProject.status
  ) {
    const clientRel = data.clients as { user_id?: string | null } | null;
    const readableStatus =
      STATUS_LABELS[parsed.data.status] ?? parsed.data.status;

    if (clientRel?.user_id) {
      await supabase.from("notifications").insert({
        user_id: clientRel.user_id,
        title: "Project Status Updated",
        message: `"${data.title}" moved to ${readableStatus}.`,
      });
    }

    await supabase.from("activity_logs").insert({
      actor_id: userId,
      action: "project_status_updated",
      entity_type: "project",
      entity_id: data.id,
      description: `Moved "${data.title}" to ${readableStatus}`,
    });
  }

  return NextResponse.json({ data });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: Admin access required" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
