import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fa] p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert size={28} />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          Error 403
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#123B5D]">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You don&apos;t have permission to view this page. Contact your
          administrator if you believe this is a mistake.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2d47]"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
