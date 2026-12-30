import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export async function GET() {
  const { userId, email, role, profile } = await getCurrentUserWithProfile();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAdmin = role === "admin";
  const displayName =
    profile?.full_name?.trim() ||
    email?.split("@")[0] ||
    (isAdmin ? "Admin User" : "Client User");

  const supabase = await createClient();

  const [clientsRes, projectsRes, invoicesRes] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id, title, status, priority, deadline, clients(name)")
      .order("created_at", { ascending: false }),
    supabase.from("invoices").select("total, status, issue_date"),
  ]);

  const totalClients = clientsRes.count ?? 0;
  const allProjects = projectsRes.data ?? [];
  const activeProjects = allProjects.filter(
    (p) => p.status !== "completed"
  ).length;

  const allInvoices = invoicesRes.data ?? [];
  const paidInvoices = allInvoices.filter((inv) => inv.status === "paid");
  const totalRevenue = paidInvoices.reduce(
    (sum, inv) => sum + Number(inv.total ?? 0),
    0
  );

  // Build monthly revenue breakdown dynamically for current & previous year (plus any year present in paid invoices)
  const currentYear = new Date().getUTCFullYear();
  const yearsSet = new Set<string>([String(currentYear), String(currentYear - 1)]);
  paidInvoices.forEach((inv) => {
    if (!inv.issue_date) return;
    const year = String(new Date(inv.issue_date).getUTCFullYear());
    if (year !== "NaN") yearsSet.add(year);
  });

  const revenueByYear: Record<string, { month: string; revenue: number }[]> = {};
  Array.from(yearsSet)
    .sort((a, b) => Number(b) - Number(a))
    .forEach((year) => {
      revenueByYear[year] = MONTHS.map((month) => ({ month, revenue: 0 }));
    });

  paidInvoices.forEach((inv) => {
    if (!inv.issue_date) return;
    const date = new Date(inv.issue_date);
    const year = String(date.getUTCFullYear());
    const monthIdx = date.getUTCMonth();
    if (revenueByYear[year] && monthIdx >= 0 && monthIdx < 12) {
      revenueByYear[year][monthIdx].revenue += Number(inv.total ?? 0);
    }
  });

  const statusLabel: Record<string, "To Do" | "In Progress" | "Review" | "Completed"> = {
    todo: "To Do",
    in_progress: "In Progress",
    review: "Review",
    completed: "Completed",
  };

  const priorityLabel: Record<string, "Low" | "Medium" | "High"> = {
    low: "Low",
    medium: "Medium",
    high: "High",
  };

  const recentProjects = allProjects.slice(0, 5).map((p) => {
    const clientRel = p.clients as { name?: string } | null;
    return {
      id: p.id,
      name: p.title,
      client: clientRel?.name ?? "Unassigned",
      deadline: p.deadline ?? "No deadline",
      status: statusLabel[p.status] ?? "To Do",
      priority: priorityLabel[p.priority] ?? "Medium",
    };
  });

  const metrics = isAdmin
    ? [
        {
          id: "total-clients",
          title: "Total Clients",
          value: String(totalClients),
          change: "Live",
          positive: true,
          detail: "from Supabase database",
          accent: "navy",
          iconName: "users",
        },
        {
          id: "total-revenue",
          title: "Total Revenue",
          value: `$${totalRevenue.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          })}`,
          change: "Live",
          positive: true,
          detail: "from paid invoices",
          accent: "teal",
          iconName: "revenue",
        },
        {
          id: "active-projects",
          title: "Active Projects",
          value: String(activeProjects),
          change: "Live",
          positive: true,
          detail: `${allProjects.length} total projects`,
          accent: "slate",
          iconName: "projects",
        },
      ]
    : [
        {
          id: "my-projects",
          title: "Active Projects",
          value: String(activeProjects),
          change: "Live",
          positive: true,
          detail: `${allProjects.length} assigned projects`,
          accent: "navy",
          iconName: "projects",
        },
        {
          id: "my-invoices",
          title: "My Invoices",
          value: String(allInvoices.length),
          change: "Live",
          positive: true,
          detail: "issued to your account",
          accent: "slate",
          iconName: "users",
        },
        {
          id: "total-billed",
          title: "Total Billed",
          value: `$${totalRevenue.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          })}`,
          change: "Live",
          positive: true,
          detail: "across your invoices",
          accent: "teal",
          iconName: "revenue",
        },
      ];

  return NextResponse.json({
    user: {
      id: userId,
      email: email ?? "",
      fullName: displayName,
      role: role ?? "client",
    },
    metrics,
    revenueByYear,
    recentProjects,
  });
}
