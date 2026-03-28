"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import { Header } from "@/components/header";
import {
  Save,
  Utensils,
  Repeat2,
  Ruler,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter, useSearchParams } from "next/navigation";
import { getReptiles, getActivities, createActivity } from "@/lib/api";
import type { Reptile, Activity } from "@/lib/types";

const tabs = [
  { label: "Feeding", value: "feeding" as const, icon: Utensils },
  { label: "Shedding", value: "shedding" as const, icon: Repeat2 },
  { label: "Growth", value: "growth" as const, icon: Ruler },
  { label: "Cleaning", value: "cleaning" as const, icon: Sparkles },
];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

const typeIcons: Record<string, React.ElementType> = {
  feeding: Utensils, weighing: Ruler, cleaning: Sparkles, other: Repeat2, handling: Repeat2, measurement: Ruler,
};

function getEntryColor(type: string) {
  switch (type) {
    case "feeding": return "bg-terracotta";
    case "weighing": case "measurement": return "bg-olive";
    default: return "bg-muted";
  }
}

function ActivityPageInner() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("feeding");
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [recentActivities, setRecentActivities] = useState<(Activity & { reptiles?: { name: string; species: string } })[]>([]);
  const [selectedReptile, setSelectedReptile] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    log_date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    Promise.all([getReptiles(), getActivities(undefined, 20)]).then(([r, a]) => {
      setReptiles(r);
      setRecentActivities(a as typeof recentActivities);
      const preselect = searchParams.get("reptile");
      if (preselect && r.some((rep) => rep.id === preselect)) {
        setSelectedReptile(preselect);
      } else if (r.length > 0) {
        setSelectedReptile(r[0].id);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router, searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedReptile) { setError("Select a reptile"); return; }
    if (!form.title) { setError("Title is required"); return; }
    setError(null);
    setSaving(true);
    try {
      await createActivity({
        reptile_id: selectedReptile,
        type: activeTab as Activity["type"],
        title: form.title,
        description: form.description || null,
        log_date: form.log_date,
      });
      setSuccess(true);
      setForm({ title: "", description: "", log_date: new Date().toISOString().slice(0, 10) });
      const fresh = await getActivities(undefined, 20);
      setRecentActivities(fresh as typeof recentActivities);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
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
      <Header title="Activity Log" />
      <div className="p-10 grid grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="col-span-2">
          <div className="border border-border bg-card p-8">
            <h2 className="font-heading text-xl font-bold mb-6">New Activity</h2>

            {error && <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 text-sm mb-4">{error}</div>}
            {success && <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 text-sm mb-4">Activity saved!</div>}

            <div className="mb-6">
              <label className="block text-xs font-heading tracking-widest text-muted mb-2">REPTILE</label>
              <select
                value={selectedReptile}
                onChange={(e) => setSelectedReptile(e.target.value)}
                className="w-full border border-border bg-cream px-4 py-3 font-heading text-sm appearance-none"
              >
                {reptiles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name} — {r.species}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-1 mb-8">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`flex items-center gap-2 px-5 py-2.5 font-heading text-sm font-semibold tracking-wide transition-colors ${
                    activeTab === tab.value ? "bg-terracotta text-white" : "bg-cream text-muted hover:text-dark"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-heading tracking-widest text-muted mb-2">TITLE *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Frozen Mouse, Weight Check..."
                  required
                  className="w-full border border-border bg-cream px-4 py-3 font-heading text-sm focus:outline-none focus:border-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-heading tracking-widest text-muted mb-2">DATE</label>
                <input
                  type="date"
                  value={form.log_date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full border border-border bg-cream px-4 py-3 font-heading text-sm focus:outline-none focus:border-dark"
                />
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-xs font-heading tracking-widest text-muted mb-2">OBSERVATIONS / NOTES</label>
              <textarea
                placeholder="Add any observations, feeding response, behavior notes..."
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full border border-border bg-cream px-4 py-3 font-heading text-sm resize-none focus:outline-none focus:border-dark"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-dark text-white px-6 py-3 font-heading text-sm font-semibold tracking-wide hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Entry
            </button>
          </div>
        </form>

        <div className="col-span-1">
          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-lg font-bold">Recent Entries</h2>
              <span className="bg-dark text-white text-xs font-heading font-semibold px-2.5 py-1 rounded-full">
                {recentActivities.length}
              </span>
            </div>

            {recentActivities.length === 0 ? (
              <p className="text-sm text-muted text-center py-8">No activities yet</p>
            ) : (
              <div className="flex flex-col gap-4">
                {recentActivities.map((entry) => {
                  const Icon = typeIcons[entry.type] || Utensils;
                  const reptileName = (entry as { reptiles?: { name: string } }).reptiles?.name || "";
                  return (
                    <div key={entry.id} className="flex items-start gap-3">
                      <div className={`${getEntryColor(entry.type)} w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="font-heading text-sm font-semibold text-dark capitalize">
                          {entry.type} — {entry.title}
                        </p>
                        <p className="text-xs text-muted">
                          {reptileName} &middot; {formatDate(entry.log_date)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Suspense fallback={<div className="min-h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-terracotta" /></div>}>
      <ActivityPageInner />
    </Suspense>
  );
}
