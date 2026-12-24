"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types/database";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const currentUserIdRef = useRef<string | null>(null);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const loadNotifications = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      currentUserIdRef.current = user.id;

      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (data) setNotifications(data as Notification[]);
    } catch {
      // Silently ignore if Supabase env is not yet configured
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadNotifications();
    }, 0);

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;

    try {
      const supabase = createClient();
      channel = supabase
        .channel("realtime-notifications")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
          },
          (payload) => {
            const incoming = payload.new as Notification;
            if (
              currentUserIdRef.current &&
              incoming.user_id !== currentUserIdRef.current
            ) {
              return;
            }
            setNotifications((curr) =>
              curr.some((n) => n.id === incoming.id)
                ? curr
                : [incoming, ...curr].slice(0, 10)
            );
          }
        )
        .subscribe();

      return () => {
        clearTimeout(timer);
        if (channel) supabase.removeChannel(channel);
      };
    } catch {
      return () => clearTimeout(timer);
    }
  }, [loadNotifications]);

  const markAsRead = async (id: string) => {
    setNotifications((curr) =>
      curr.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    try {
      const supabase = createClient();
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id);
    } catch {
      // Ignore network errors cleanly
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-[#123B5D] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#14B8A6] px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h3 className="text-xs font-bold text-[#123B5D] dark:text-white">
              Notifications
            </h3>
            <span className="text-[11px] text-slate-400">
              {unreadCount} unread
            </span>
          </div>

          <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-400">
                No notifications yet.
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start gap-2 px-4 py-3 ${
                    n.is_read ? "opacity-60" : "bg-[#14B8A6]/5"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#123B5D] dark:text-white">
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {n.message}
                    </p>
                  </div>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      aria-label="Mark as read"
                      className="shrink-0 rounded-lg p-1 text-[#0d9488] hover:bg-[#14B8A6]/15"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
