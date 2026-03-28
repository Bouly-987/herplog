"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Bell, Plus, Loader2, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getReminders, getReptiles, createReminder } from "@/lib/api";
import type { Reminder, Reptile } from "@/lib/types";

function formatDue(dateStr: string | null) {
  if (!dateStr) return { text: "No date set", color: "text-muted" };
  const diff = new Date(dateStr).getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return { text: `Overdue by ${Math.abs(days)} days`, color: "text-terracotta font-semibold" };
  if (days === 0) return { text: "Due today", color: "text-terracotta font-semibold" };
  if (days === 1) return { text: "Due tomorrow", color: "text-terracotta" };
  return { text: `Due in ${days} days`, color: "text-muted" };
}

export default function RemindersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reminders, setReminders] = useState<(Reminder & { reptiles?: { name: string } })[]>([]);
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    reptile_id: "",
    type: "feeding" as Reminder["type"],
    title: "",
    description: "",
    frequency: "weekly" as Reminder["frequency"],
    next_due: "",
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    Promise.all([getReminders(), getReptiles()]).then(([r, reps]) => {
      setReminders(r as typeof reminders);
      setReptiles(reps);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSubmit = async () => {
    if (!form.title) return;
    setSaving(true);
    try {
      await createReminder({
        reptile_id: form.reptile_id || null,
        type: form.type,
        title: form.title,
        description: form.description || null,
        frequency: form.frequency,
        next_due: form.next_due || null,
      });
      const updated = await getReminders();
      setReminders(updated as typeof reminders);
      setShowForm(false);
      setForm({ reptile_id: "", type: "feeding", title: "", description: "", frequency: "weekly", next_due: "" });
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header title="Reminders" />
      <div className="p-10 max-w-5xl">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="font-heading text-4xl font-bold mb-2">Reminders</h2>
            <p className="text-muted">Keep your reptiles on schedule</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-dark text-white text-sm font-heading hover:bg-dark-hover"
          >
            <Plus className="w-4 h-4" /> ADD REMINDER
          </button>
        </div>

        <hr className="border-border my-8" />

        {showForm && (
          <div className="border-2 border-dark bg-white p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-lg font-bold">New Reminder</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Title *</label>
                <input value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="e.g. Feed Luna" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Reptile</label>
                <select value={form.reptile_id} onChange={(e) => setForm(p => ({ ...p, reptile_id: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  <option value="">General (no reptile)</option>
                  {reptiles.map(r => <option key={r.id} value={r.id}>{r.name} — {r.species}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Type</label>
                <select value={form.type} onChange={(e) => setForm(p => ({ ...p, type: e.target.value as Reminder["type"] }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  {["feeding", "supplement", "cleaning", "vet", "other"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Frequency</label>
                <select value={form.frequency || ""} onChange={(e) => setForm(p => ({ ...p, frequency: (e.target.value || null) as Reminder["frequency"] }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  {["daily", "weekly", "biweekly", "monthly", "custom"].map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Next Due</label>
                <input type="date" value={form.next_due} onChange={(e) => setForm(p => ({ ...p, next_due: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Description</label>
                <input value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="Optional notes" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-6 py-3 border border-border text-sm font-heading">Cancel</button>
              <button onClick={handleSubmit} disabled={saving || !form.title} className="px-6 py-3 bg-terracotta text-white text-sm font-heading font-bold disabled:opacity-60">
                {saving ? "Saving..." : "Create Reminder"}
              </button>
            </div>
          </div>
        )}

        {reminders.length === 0 && !showForm ? (
          <div className="border border-border bg-card p-12 text-center text-muted">
            No reminders set. Add reminders to stay on top of care schedules.
          </div>
        ) : (
          <div className="border border-border bg-card divide-y divide-border">
            {reminders.map((r) => {
              const due = formatDue(r.next_due);
              return (
                <div key={r.id} className="flex items-center justify-between px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-terracotta flex items-center justify-center">
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-sm">{r.title}</p>
                      <p className="text-sm text-muted">
                        {(r as { reptiles?: { name: string } }).reptiles?.name || "General"} &middot; {r.frequency}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm ${due.color}`}>{due.text}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
