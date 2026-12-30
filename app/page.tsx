"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { AnalyticsCards } from "@/components/dashboard/AnalyticsCards";
import {
  AnalyticsCardsSkeleton,
  RecentProjectsTableSkeleton,
  RevenueChartSkeleton,
} from "@/components/dashboard/DashboardSkeletons";
import { Header } from "@/components/dashboard/Header";
import { RecentProjectsTable } from "@/components/dashboard/RecentProjectsTable";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { Sidebar } from "@/components/dashboard/Sidebar";
import type {
  AnalyticsMetric,
  NavSection,
  ProjectItem,
  RevenuePoint,
  RevenueYear,
} from "@/lib/types/dashboard";

export default function Home() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<NavSection>("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Loading...");
  const [userRole, setUserRole] = useState<"admin" | "client">("client");
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [revenueByYear, setRevenueByYear] = useState<
    Record<RevenueYear, RevenuePoint[]>
  >({
    "2026": [],
    "2025": [],
  });
  const [recentProjects, setRecentProjects] = useState<ProjectItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        if (json.user) {
          setUserName(json.user.fullName ?? "User");
          setUserRole(json.user.role === "admin" ? "admin" : "client");
        }
        setMetrics(json.metrics ?? []);
        setRevenueByYear(json.revenueByYear ?? { "2026": [], "2025": [] });
        setRecentProjects(json.recentProjects ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isAdmin = userRole === "admin";

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          userName={userName}
          userRole={userRole}
        />

        <main className="min-w-0 flex-1">
          <Header
            activeNav={activeNav}
            onOpenMobile={() => setMobileOpen(true)}
            userName={userName}
            userRole={userRole}
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="mx-auto max-w-7xl p-5 sm:p-8"
          >
            <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#123B5D] via-[#174d78] to-[#0d9488] p-6 text-white shadow-xl shadow-[#123B5D]/15 sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#14B8A6]/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-20 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100 backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
                    {isAdmin ? "Admin Workspace" : "Client Portal"}
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {isAdmin ? "Dashboard Overview" : "My Dashboard"}
                  </h1>
                  <p className="mt-1.5 text-sm text-blue-100/90">
                    {isAdmin
                      ? "Real-time overview of your clients, projects, and revenue."
                      : "Track the status of your assigned projects and invoices."}
                  </p>
                </div>

                {isAdmin && (
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#123B5D] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-50 hover:shadow-xl active:translate-y-0"
                  >
                    <Plus size={18} />
                    Add New Project
                  </Link>
                )}
              </div>
            </div>

            {loading ? (
              <>
                <AnalyticsCardsSkeleton />
                <RevenueChartSkeleton />
                <RecentProjectsTableSkeleton />
              </>
            ) : (
              <>
                <AnalyticsCards metrics={metrics} />
                <RevenueChart dataByYear={revenueByYear} />
                <RecentProjectsTable
                  projects={recentProjects}
                  onViewAll={() => router.push("/projects")}
                />
              </>
            )}

            <footer className="mt-8 text-center text-xs text-slate-400">
              © 2026 Rabeeb Codes Technologies. All rights reserved.
            </footer>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
