"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import {
  TriangleAlert,
  Check,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getActivities, getReminders } from "@/lib/api";
import type { Activity, Reminder } from "@/lib/types";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activities, setActivities] = useState<(Activity & { reptiles?: { name: string } })[]>([]);
  const [reminders, setReminders] = useState<(Reminder & { reptiles?: { name: string } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    Promise.all([getActivities(undefined, 10), getReminders()]).then(([a, r]) => {
      setActivities(a as typeof activities);
      setReminders(r as typeof reminders);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  const overdueReminders = reminders.filter((r) => r.next_due && new Date(r.next_due) < new Date());
  const totalNotifs = overdueReminders.length + activities.length;

  return (
    <div className="min-h-full">
      <Header title="Notifications" />
      <div className="p-10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading text-3xl font-bold text-dark">Notifications</h2>
          {totalNotifs > 0 && (
            <span className="bg-terracotta text-white text-xs font-heading font-bold tracking-widest px-3.5 py-1.5">
              {totalNotifs} ITEMS
            </span>
          )}
        </div>
        <p className="text-sm text-muted mb-8">Stay on top of your reptile care alerts</p>

        {/* Overdue Reminders */}
        {overdueReminders.length > 0 && (
          <>
            <p className="text-xs font-heading font-bold tracking-widest text-muted mb-3">OVERDUE REMINDERS</p>
            <div className="mb-8">
              {overdueReminders.map((r) => (
                <div key={r.id} className="flex items-center gap-4 px-5 py-4 bg-white border-b border-border">
                  <div className="w-2.5 h-2.5 bg-terracotta shrink-0" />
                  <div className="w-10 h-10 bg-terracotta flex items-center justify-center shrink-0">
                    <TriangleAlert className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-semibold text-dark">{r.title}</p>
                    <p className="text-xs text-muted">
                      {(r as { reptiles?: { name: string } }).reptiles?.name || "General"} &middot; {r.frequency}
                    </p>
                  </div>
                  <span className="text-xs text-terracotta font-semibold shrink-0">Overdue</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Recent Activity */}
        <p className="text-xs font-heading font-bold tracking-widest text-muted mb-3">RECENT ACTIVITY</p>
        {activities.length === 0 ? (
          <div className="border border-border bg-card p-8 text-center text-muted">No recent activity</div>
        ) : (
          <div>
            {activities.map((a) => (
              <div key={a.id} className="flex items-center gap-4 px-5 py-4 bg-cream border-b border-border">
                <div className="w-2.5 h-2.5 bg-olive shrink-0" />
                <div className="w-10 h-10 bg-olive flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm font-medium text-dark capitalize">{a.type} — {a.title}</p>
                  <p className="text-xs text-muted">
                    {(a as { reptiles?: { name: string } }).reptiles?.name || ""}
                  </p>
                </div>
                <span className="text-xs text-[#aaa] shrink-0">{timeAgo(a.log_date)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
