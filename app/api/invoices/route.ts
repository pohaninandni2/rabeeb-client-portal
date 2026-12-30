import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session";
import { invoiceSchema } from "@/lib/validations/invoice";

export async function GET() {
  const { userId } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  // RLS ensures admins see all invoices and clients see only their own.
  const { data, error } = await supabase
    .from("invoices")
    .select("*, clients(id, name, email, company, address), projects(id, title), invoice_items(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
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

  const parsed = invoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Compute totals strictly on the server to prevent tampering.
  const itemsWithAmount = parsed.data.items.map((item) => ({
    description: item.description,
    quantity: Number(item.quantity.toFixed(2)),
    unit_price: Number(item.unit_price.toFixed(2)),
    amount: Number((item.quantity * item.unit_price).toFixed(2)),
  }));

  const subtotal = Number(
    itemsWithAmount.reduce((sum, item) => sum + item.amount, 0).toFixed(2)
  );
  const tax = Number(parsed.data.tax.toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  if (total <= 0) {
    return NextResponse.json(
      { error: "Invoice total must be greater than $0.00." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .insert({
      client_id: parsed.data.client_id,
      project_id: parsed.data.project_id || null,
      invoice_number: parsed.data.invoice_number,
      issue_date: parsed.data.issue_date,
      due_date: parsed.data.due_date,
      subtotal,
      tax,
      total,
      status: parsed.data.status,
    })
    .select("*")
    .single();

  if (invoiceError) {
    const statusCode = invoiceError.code === "23505" ? 409 : 500;
    return NextResponse.json(
      { error: invoiceError.code === "23505" ? "Invoice number already exists." : invoiceError.message },
      { status: statusCode }
    );
  }

  const { error: itemsError } = await supabase.from("invoice_items").insert(
    itemsWithAmount.map((item) => ({
      invoice_id: invoice.id,
      ...item,
    }))
  );

  if (itemsError) {
    // Roll back orphaned invoice header if line items insert fails.
    await supabase.from("invoices").delete().eq("id", invoice.id);
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json(
    { data: { ...invoice, invoice_items: itemsWithAmount } },
    { status: 201 }
  );
}
