"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Plus, Loader2, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getShedRecords, getReptiles, createShedRecord } from "@/lib/api";
import type { ShedRecord, Reptile } from "@/lib/types";

export default function GalleryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [sheds, setSheds] = useState<(ShedRecord & { reptiles?: { name: string; species: string } })[]>([]);
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    reptile_id: "",
    quality: "complete" as ShedRecord["quality"],
    shed_date: new Date().toISOString().split("T")[0],
    notes: "",
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    Promise.all([getShedRecords(), getReptiles()]).then(([s, reps]) => {
      setSheds(s as typeof sheds);
      setReptiles(reps);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSubmit = async () => {
    if (!form.reptile_id) return;
    setSaving(true);
    try {
      await createShedRecord({
        reptile_id: form.reptile_id,
        quality: form.quality,
        shed_date: form.shed_date,
        notes: form.notes || null,
      });
      const updated = await getShedRecords();
      setSheds(updated as typeof sheds);
      setShowForm(false);
      setForm({ reptile_id: "", quality: "complete", shed_date: new Date().toISOString().split("T")[0], notes: "" });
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
      <Header title="Shedding Gallery" />
      <div className="p-10">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="font-heading text-3xl font-bold mb-1">Shedding Gallery</h2>
            <p className="text-muted">Track shed progress across your collection</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-dark text-white text-sm font-heading hover:bg-dark-hover transition-colors"
          >
            <Plus className="w-4 h-4" /> Add New Shed Record
          </button>
        </div>

        {showForm && (
          <div className="border-2 border-dark bg-white p-6 mb-8 max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-lg font-bold">New Shed Record</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Reptile *</label>
                <select value={form.reptile_id} onChange={(e) => setForm(p => ({ ...p, reptile_id: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  <option value="">Select reptile...</option>
                  {reptiles.map(r => <option key={r.id} value={r.id}>{r.name} — {r.species}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Quality</label>
                <select value={form.quality} onChange={(e) => setForm(p => ({ ...p, quality: e.target.value as ShedRecord["quality"] }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  <option value="complete">Complete</option>
                  <option value="incomplete">Incomplete</option>
                  <option value="stuck">Stuck</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Shed Date</label>
                <input type="date" value={form.shed_date} onChange={(e) => setForm(p => ({ ...p, shed_date: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Notes</label>
                <input value={form.notes} onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="Optional notes" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-6 py-3 border border-border text-sm font-heading">Cancel</button>
              <button onClick={handleSubmit} disabled={saving || !form.reptile_id} className="px-6 py-3 bg-terracotta text-white text-sm font-heading font-bold disabled:opacity-60">
                {saving ? "Saving..." : "Add Record"}
              </button>
            </div>
          </div>
        )}

        {sheds.length === 0 && !showForm ? (
          <div className="border border-border bg-card p-12 text-center text-muted">
            No shedding records yet. Record your reptiles' sheds to track patterns.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {sheds.map((shed) => {
              const statusColor = shed.quality === "complete" ? "bg-olive" : "bg-terracotta";
              const statusLabel = shed.quality?.toUpperCase() || "RECORDED";
              const reptileName = (shed as { reptiles?: { name: string } }).reptiles?.name || "";
              return (
                <div key={shed.id} className="border border-border bg-card overflow-hidden">
                  <div className="h-48 bg-gradient-to-br from-olive/30 to-olive/10 flex items-center justify-center text-4xl">
                    🐍
                  </div>
                  <div className="p-4">
                    <span className={`${statusColor} text-white text-xs px-2 py-0.5 font-heading font-semibold tracking-wide inline-block mb-2`}>
                      {statusLabel}
                    </span>
                    <p className="font-heading font-bold text-sm mb-1">
                      {new Date(shed.shed_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    </p>
                    <p className="text-xs text-muted">{reptileName}</p>
                    {shed.notes && <p className="text-xs text-muted leading-relaxed mt-1">{shed.notes}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
