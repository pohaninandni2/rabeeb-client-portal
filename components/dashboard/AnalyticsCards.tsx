"use client";

import {
  FolderKanban,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import type { AnalyticsMetric } from "@/lib/types/dashboard";

const ICON_MAP = {
  users: Users,
  revenue: TrendingUp,
  projects: FolderKanban,
} as const;

const ACCENT_STYLES: Record<
  AnalyticsMetric["accent"],
  { bar: string; icon: string; glow: string }
> = {
  navy: {
    bar: "from-[#123B5D] via-[#1c5786] to-[#14B8A6]",
    icon: "bg-gradient-to-br from-[#123B5D] to-[#1e5788] text-white shadow-md shadow-[#123B5D]/20",
    glow: "group-hover:shadow-[#123B5D]/10",
  },
  teal: {
    bar: "from-[#14B8A6] via-[#0d9488] to-[#123B5D]",
    icon: "bg-gradient-to-br from-[#14B8A6] to-[#0d9488] text-white shadow-md shadow-[#14B8A6]/25",
    glow: "group-hover:shadow-[#14B8A6]/15",
  },
  slate: {
    bar: "from-[#1e4b73] via-[#14B8A6] to-[#0d9488]",
    icon: "bg-gradient-to-br from-slate-700 to-[#123B5D] text-white shadow-md shadow-slate-700/20",
    glow: "group-hover:shadow-slate-500/10",
  },
};

interface AnalyticsCardsProps {
  metrics: AnalyticsMetric[];
}

export function AnalyticsCards({ metrics }: AnalyticsCardsProps) {
  return (
    <section
      aria-label="Key Performance Metrics"
      className="mb-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {metrics.map((card) => {
        const Icon = ICON_MAP[card.iconName];
        const style = ACCENT_STYLES[card.accent];
        return (
          <article
            key={card.id}
            className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#14B8A6]/40 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/90 ${style.glow}`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`}
            />

            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card.title}
              </p>
              <div
                className={`rounded-xl p-3 transition-transform duration-300 group-hover:scale-110 ${style.icon}`}
              >
                <Icon size={20} />
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-2">
              <h3 className="text-3xl font-bold tracking-tight text-[#123B5D] dark:text-white">
                {card.value}
              </h3>
              <span
                className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  card.positive
                    ? "bg-[#14B8A6]/15 text-[#0f766e] dark:text-[#2dd4bf]"
                    : "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                }`}
              >
                {card.positive ? (
                  <TrendingUp size={13} />
                ) : (
                  <TrendingDown size={13} />
                )}
                {card.change}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-400">{card.detail}</p>
          </article>
        );
      })}
    </section>
  );
}
