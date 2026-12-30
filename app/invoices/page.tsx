import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InvoicesManager } from "@/components/invoices/InvoicesManager";
import { getCurrentUserWithProfile } from "@/lib/auth/session";

async function InvoicesContent() {
  const { userId, role } = await getCurrentUserWithProfile();

  if (!userId) {
    redirect("/login?next=/invoices");
  }

  return <InvoicesManager isAdmin={role === "admin"} />;
}

export default function InvoicesPage() {
  return (
    <div className="min-h-screen bg-[#f5f7fa] p-5 text-slate-800 sm:p-8 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0d9488] hover:text-[#123B5D]"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900" />
          }
        >
          <InvoicesContent />
        </Suspense>
      </div>
    </div>
  );
}
