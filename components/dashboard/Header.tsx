"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { NavSection } from "@/lib/types/dashboard";

interface HeaderProps {
  activeNav: NavSection;
  onOpenMobile: () => void;
  userName?: string;
  userRole?: "admin" | "client";
}

export function Header({
  activeNav,
  onOpenMobile,
  userName = "User",
  userRole = "client",
}: HeaderProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const isAdmin = userRole === "admin";
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || "U";

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    if (isAdmin) {
      router.push(`/clients?search=${encodeURIComponent(query)}`);
    } else {
      router.push(`/projects?search=${encodeURIComponent(query)}`);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md transition-colors sm:px-8 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-[#123B5D] lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <div>
          <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">{activeNav}</h2>
          <p className="hidden text-xs text-slate-400 sm:block">
            {isAdmin
              ? "Welcome back! Here's your agency overview."
              : "Welcome back! Track your projects and invoices."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 transition focus-within:border-[#14B8A6] focus-within:bg-white sm:flex dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800"
        >
          <Search size={16} className="text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isAdmin ? "Search clients..." : "Search projects..."}
            aria-label="Search dashboard"
            className="w-36 bg-transparent text-xs text-slate-700 placeholder:text-slate-400 outline-none md:w-48 dark:text-slate-200"
          />
        </form>

        <ThemeToggle />

        <NotificationBell />

        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#14B8A6]/15 text-sm font-bold text-[#0d9488] sm:flex">
          {avatarInitial}
        </div>
      </div>
    </header>
  );
}
