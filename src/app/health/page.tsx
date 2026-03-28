"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Activity, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getReptiles } from "@/lib/api";
import type { Reptile } from "@/lib/types";
import Link from "next/link";

export default function HealthPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reptiles, setReptiles] = useState<Reptile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    getReptiles().then((data) => { setReptiles(data); setLoading(false); }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header title="Health" />
      <div className="p-10 max-w-5xl">
        <h2 className="font-heading text-3xl font-bold mb-8">Health Overview</h2>
        {reptiles.length === 0 ? (
          <div className="border border-border bg-card p-12 text-center text-muted">
            Add reptiles first to track their health.
          </div>
        ) : (
          <div className="border border-border bg-card divide-y divide-border">
            <div className="grid grid-cols-5 px-6 py-3 text-xs font-heading tracking-widest text-muted">
              <span>REPTILE</span>
              <span>SPECIES</span>
              <span>WEIGHT</span>
              <span>STATUS</span>
              <span>ACTIONS</span>
            </div>
            {reptiles.map((r) => (
              <div key={r.id} className="grid grid-cols-5 px-6 py-4 items-center">
                <span className="font-heading font-bold">{r.name}</span>
                <span className="text-sm text-muted">{r.species}</span>
                <span className="text-sm">{r.weight_grams ? `${r.weight_grams}g` : "—"}</span>
                <span className="text-sm font-semibold text-olive">Active</span>
                <Link href={`/reptiles/${r.id}`} className="text-sm text-terracotta font-heading hover:underline flex items-center gap-1">
                  <Activity className="w-4 h-4" /> View Report
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
