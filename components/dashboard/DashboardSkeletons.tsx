export function AnalyticsCardsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mb-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="mt-5 flex items-end justify-between">
            <div className="h-8 w-28 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="mt-3 h-3 w-20 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

export function RevenueChartSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mb-7 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-2 h-3 w-48 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="h-[280px] w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

export function RecentProjectsTableSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="border-b border-slate-100 p-5 sm:px-7 dark:border-slate-800">
        <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-2 h-3 w-52 rounded bg-slate-100 dark:bg-slate-800" />
      </div>
      <div className="divide-y divide-slate-100 px-7 dark:divide-slate-800">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex items-center justify-between py-5">
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-28 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-16 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
