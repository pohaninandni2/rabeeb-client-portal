"use client";

import Link from "next/link";
import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import type { NavItemConfig, NavSection } from "@/lib/types/dashboard";

const NAV_ROUTES: Record<NavSection, string> = {
  Dashboard: "/",
  Clients: "/clients",
  Projects: "/projects",
  Invoices: "/invoices",
  Settings: "/",
};

const WORKSPACE_NAV_ITEMS: NavItemConfig[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Clients", icon: Users },
  { label: "Projects", icon: FolderKanban },
  { label: "Invoices", icon: FileText },
];

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userName?: string;
  userRole?: "admin" | "client";
}

export function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  userName = "Loading...",
  userRole = "client",
}: SidebarProps) {
  const isAdmin = userRole === "admin";
  const visibleNavItems = WORKSPACE_NAV_ITEMS.filter(
    (item) => item.label !== "Clients" || isAdmin
  );
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || "U";

  const handleSelect = (section: NavSection) => {
    onSelectNav(section);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/80 bg-white px-5 py-7 transition-transform duration-300 ease-out lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
        aria-label="Sidebar Navigation"
      >
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#123B5D] via-[#174d78] to-[#14B8A6] text-xl font-bold text-white shadow-lg shadow-[#123B5D]/25">
            R
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-wide text-[#123B5D] dark:text-white">
              RABEEB CODES
            </h1>
            <p className="truncate text-xs text-slate-400">Management Portal</p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="ml-auto rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#123B5D] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {visibleNavItems.map((item) => {
            const isActive = activeNav === item.label;
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={NAV_ROUTES[item.label]}
                onClick={() => handleSelect(item.label)}
                className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#123B5D] to-[#18527f] text-white shadow-lg shadow-[#123B5D]/20"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#123B5D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                <Icon
                  size={19}
                  className={
                    isActive
                      ? "text-[#14B8A6]"
                      : "text-slate-400 transition-colors group-hover:text-[#123B5D]"
                  }
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6">
          <div className="mb-5 rounded-2xl bg-gradient-to-br from-[#123B5D] to-[#0d2d47] p-5 text-white shadow-md shadow-[#123B5D]/15">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#14B8A6]/20 text-[#14B8A6]">
              <TrendingUp size={18} />
            </div>
            <p className="text-sm font-semibold">Grow your business</p>
            <p className="mt-1 text-xs leading-5 text-slate-200">
              Manage your clients, projects, and revenue in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSelect("Settings")}
            className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
              activeNav === "Settings"
                ? "bg-[#123B5D] text-white shadow-lg shadow-[#123B5D]/15"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-[#123B5D]"
            }`}
          >
            <Settings
              size={19}
              className={
                activeNav === "Settings"
                  ? "text-[#14B8A6]"
                  : "text-slate-400 transition-colors group-hover:text-[#123B5D]"
              }
            />
            Settings
          </button>

          <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14B8A6]/15 font-bold text-[#0d9488]">
              {avatarInitial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {userName}
              </p>
              <p className="truncate text-xs text-slate-400">
                {isAdmin ? "Administrator" : "Client Account"}
              </p>
            </div>
            <form action="/auth/signout" method="post" className="ml-auto shrink-0">
              <button
                type="submit"
                title="Sign out"
                aria-label="Sign out"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
