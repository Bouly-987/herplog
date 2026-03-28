"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getDashboardStats } from "@/lib/api";
import type { Reptile } from "@/lib/types";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [stats, setStats] = useState({ reptileCount: 0, remindersDue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    getDashboardStats().then((data) => {
      setReptiles(data.reptiles);
      setStats({ reptileCount: data.reptileCount, remindersDue: data.remindersDue });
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

  const statCards = [
    { label: "RESIDENTS", value: String(stats.reptileCount), dark: true },
    { label: "AVG HUMIDITY", value: "—" },
    { label: "SYSTEM STATUS", value: "Optimal", valueColor: "text-olive" },
    { label: "REMINDERS DUE", value: String(stats.remindersDue), valueColor: stats.remindersDue > 0 ? "text-terracotta" : "text-olive" },
  ];

  return (
    <div className="min-h-full">
      <Header title="Your Vivarium" />
      <div className="p-10">
        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-6 mb-10">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className={`p-6 border ${
                stat.dark ? "bg-dark text-white border-dark" : "bg-card border-border"
              }`}
            >
              <p className={`font-heading text-4xl font-bold mb-2 ${stat.valueColor || (stat.dark ? "text-white" : "text-dark")}`}>
                {stat.value}
              </p>
              <p className="text-xs font-heading tracking-widest text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Active Residents */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-2xl font-bold">Active Residents</h2>
          <Link href="/reptiles" className="flex items-center gap-2 px-4 py-2 border border-border text-sm font-heading tracking-wide hover:bg-dark hover:text-white transition-colors">
            VIEW ALL <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {reptiles.length === 0 ? (
          <div className="border border-border bg-card p-12 text-center">
            <p className="text-muted mb-4">No reptiles yet. Add your first one!</p>
            <Link href="/reptiles/new" className="inline-flex items-center gap-2 px-6 py-3 bg-terracotta text-white font-heading text-sm font-semibold tracking-wide">
              Add Reptile
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-6">
            {reptiles.slice(0, 4).map((reptile) => (
              <Link key={reptile.id} href={`/reptiles/${reptile.id}`} className="border border-border bg-card hover:shadow-lg transition-shadow group">
                <div className="h-44 bg-gradient-to-br from-olive/20 to-olive/5 flex items-center justify-center text-5xl">
                  {reptile.photo_url ? (
                    <img src={reptile.photo_url} alt={reptile.name} className="w-full h-full object-cover" />
                  ) : "🐍"}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-heading font-bold">{reptile.name}</span>
                    <span className="bg-olive text-white text-xs px-2 py-0.5 font-heading font-semibold tracking-wide">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-sm text-muted">{reptile.species}</p>
                  {reptile.weight_grams && (
                    <p className="text-sm text-muted mt-1">{reptile.weight_grams}g</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
