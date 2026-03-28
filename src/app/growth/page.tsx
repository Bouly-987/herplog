"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { TrendingUp, Utensils, Target, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getReptiles, getActivities } from "@/lib/api";
import type { Reptile, Activity } from "@/lib/types";

export default function GrowthPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [selectedReptile, setSelectedReptile] = useState<Reptile | null>(null);
  const [weighings, setWeighings] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    getReptiles().then((data) => {
      setReptiles(data);
      if (data.length > 0) setSelectedReptile(data[0]);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!selectedReptile) return;
    getActivities(selectedReptile.id, 50).then((data) => {
      setWeighings(data.filter((a) => a.type === "growth"));
    }).catch(() => {});
  }, [selectedReptile]);

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!selectedReptile) {
    return (
      <div className="min-h-full">
        <Header title="Growth Analytics" />
        <div className="p-10 text-center text-muted">Add reptiles first to track growth.</div>
      </div>
    );
  }

  const metrics = [
    {
      label: "CURRENT WEIGHT",
      value: selectedReptile.weight_grams ? `${selectedReptile.weight_grams}g` : "—",
      dark: true,
    },
    {
      label: "CURRENT LENGTH",
      value: selectedReptile.length_cm ? `${selectedReptile.length_cm}cm` : "—",
      dark: false,
    },
    {
      label: "WEIGHINGS LOGGED",
      value: String(weighings.length),
      dark: false,
    },
  ];

  return (
    <div className="min-h-full">
      <Header
        title={`${selectedReptile.name} (${selectedReptile.species})`}
        breadcrumb={[
          { label: "Growth", href: "/growth" },
          { label: `${selectedReptile.name} (${selectedReptile.species})` },
        ]}
      />
      <div className="p-10">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <h2 className="font-heading text-2xl font-bold">{selectedReptile.name} ({selectedReptile.species})</h2>
            <span className="bg-olive text-white text-xs px-3 py-1 font-heading font-semibold tracking-widest">
              ACTIVE
            </span>
          </div>
          {reptiles.length > 1 && (
            <select
              value={selectedReptile.id}
              onChange={(e) => {
                const r = reptiles.find((rep) => rep.id === e.target.value);
                if (r) setSelectedReptile(r);
              }}
              className="px-4 py-2 text-sm font-heading border border-border bg-card"
            >
              {reptiles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={`p-6 border ${metric.dark ? "bg-dark text-white border-dark" : "bg-card border-border"}`}
            >
              <p className={`font-heading text-4xl font-bold mb-2 ${metric.dark ? "text-white" : "text-dark"}`}>
                {metric.value}
              </p>
              <p className="text-xs font-heading tracking-widest text-muted">{metric.label}</p>
            </div>
          ))}
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-3 gap-6">
          {[
            { label: "Log Weight", icon: TrendingUp, href: `/activity?reptile=${selectedReptile.id}` },
            { label: "Feeding Analysis", icon: Utensils, href: `/activity?reptile=${selectedReptile.id}` },
            { label: "View Profile", icon: Target, href: `/reptiles/${selectedReptile.id}` },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => router.push(action.href)}
                className="flex items-center gap-4 p-6 border border-border bg-card text-left hover:shadow-lg transition-shadow"
              >
                <div className="w-10 h-10 border border-border flex items-center justify-center">
                  <Icon className="w-5 h-5 text-terracotta" />
                </div>
                <span className="font-heading font-bold text-dark">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
