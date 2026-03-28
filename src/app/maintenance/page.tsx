"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Plus, Wrench, Loader2, Lightbulb, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getEquipment, getReptiles, createEquipment } from "@/lib/api";
import type { Equipment, Reptile } from "@/lib/types";

export default function MaintenancePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<(Equipment & { reptiles?: { name: string; species: string } })[]>([]);
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    reptile_id: "",
    name: "",
    type: "lighting" as Equipment["type"],
    install_date: "",
    lifespan_days: "",
    notes: "",
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    Promise.all([getEquipment(), getReptiles()]).then(([eq, reps]) => {
      setEquipment(eq as typeof equipment);
      setReptiles(reps);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSubmit = async () => {
    if (!form.name || !form.reptile_id) return;
    setSaving(true);
    try {
      await createEquipment({
        reptile_id: form.reptile_id,
        name: form.name,
        type: form.type,
        install_date: form.install_date || null,
        lifespan_days: form.lifespan_days ? Number(form.lifespan_days) : 90,
        notes: form.notes || null,
      });
      const updated = await getEquipment();
      setEquipment(updated as typeof equipment);
      setShowForm(false);
      setForm({ reptile_id: "", name: "", type: "lighting", install_date: "", lifespan_days: "", notes: "" });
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
      <Header title="Maintenance" />
      <div className="p-10 max-w-5xl">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="font-heading text-4xl font-bold mb-2">Maintenance</h2>
            <p className="text-muted">Track equipment health & replacements across all enclosures.</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-dark text-white text-sm font-heading hover:bg-dark-hover"
          >
            <Plus className="w-4 h-4" /> ADD EQUIPMENT
          </button>
        </div>

        <hr className="border-border my-8" />

        {showForm && (
          <div className="border-2 border-dark bg-white p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-lg font-bold">New Equipment</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Equipment Name *</label>
                <input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="e.g. UVB Tube T5" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Reptile *</label>
                <select value={form.reptile_id} onChange={(e) => setForm(p => ({ ...p, reptile_id: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  <option value="">Select reptile...</option>
                  {reptiles.map(r => <option key={r.id} value={r.id}>{r.name} — {r.species}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Type</label>
                <select value={form.type} onChange={(e) => setForm(p => ({ ...p, type: e.target.value as Equipment["type"] }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta">
                  {["lighting", "heating", "misting", "filter", "other"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Install Date</label>
                <input type="date" value={form.install_date} onChange={(e) => setForm(p => ({ ...p, install_date: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Lifespan (Days)</label>
                <input type="number" value={form.lifespan_days} onChange={(e) => setForm(p => ({ ...p, lifespan_days: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="e.g. 180" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Notes</label>
                <input value={form.notes} onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta" placeholder="Optional notes" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-6 py-3 border border-border text-sm font-heading">Cancel</button>
              <button onClick={handleSubmit} disabled={saving || !form.name || !form.reptile_id} className="px-6 py-3 bg-terracotta text-white text-sm font-heading font-bold disabled:opacity-60">
                {saving ? "Saving..." : "Add Equipment"}
              </button>
            </div>
          </div>
        )}

        {equipment.length === 0 && !showForm ? (
          <div className="border border-border bg-card p-12 text-center text-muted">
            No equipment tracked yet. Add equipment to monitor maintenance schedules.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {equipment.map((eq) => (
              <div key={eq.id} className="border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Wrench className="w-5 h-5 text-muted" />
                    <span className="font-heading font-bold">{eq.name}</span>
                  </div>
                  <span className="bg-olive text-white text-xs px-2 py-0.5 font-heading font-semibold tracking-wide">
                    ACTIVE
                  </span>
                </div>
                <p className="text-sm text-muted">
                  {(eq as { reptiles?: { name: string } }).reptiles?.name || "General"} &middot; {eq.type || "Other"}
                </p>
                {eq.install_date && (
                  <p className="text-sm text-muted mt-1">Installed: {new Date(eq.install_date).toLocaleDateString()}</p>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="border border-border bg-card p-6 flex items-start gap-4 mt-8">
          <Lightbulb className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
          <div>
            <p className="font-heading font-bold mb-1">Photoperiod Tip</p>
            <p className="text-sm text-muted">
              Adjust light cycles seasonally to mimic natural patterns for healthier reptiles. Consider a 12/12 cycle for tropical species.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
