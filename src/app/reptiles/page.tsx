"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import Link from "next/link";
import { Plus, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getReptiles } from "@/lib/api";
import type { Reptile } from "@/lib/types";

function getAge(dob: string | null): string {
  if (!dob) return "—";
  const years = Math.floor((Date.now() - new Date(dob).getTime()) / 31536000000);
  if (years < 1) return "< 1 Year";
  return `${years} Year${years > 1 ? "s" : ""}`;
}

export default function ReptilesPage() {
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
      <Header title="Reptiles" />
      <div className="p-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl font-bold">All Reptiles</h2>
          <Link href="/reptiles/new" className="flex items-center gap-2 px-5 py-3 bg-terracotta text-white text-sm font-heading font-semibold tracking-wide hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> ADD REPTILE
          </Link>
        </div>

        {reptiles.length === 0 ? (
          <div className="border border-border bg-card p-12 text-center">
            <p className="text-muted mb-4">No reptiles in your collection yet.</p>
            <Link href="/reptiles/new" className="inline-flex items-center gap-2 px-6 py-3 bg-terracotta text-white font-heading text-sm font-semibold">
              Add Your First Reptile
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {reptiles.map((r) => (
              <Link key={r.id} href={`/reptiles/${r.id}`} className="border border-border bg-card p-6 hover:shadow-lg transition-shadow flex gap-6">
                <div className="w-24 h-24 bg-gradient-to-br from-olive/20 to-olive/5 flex items-center justify-center text-3xl shrink-0">
                  {r.photo_url ? (
                    <img src={r.photo_url} alt={r.name} className="w-full h-full object-cover" />
                  ) : "🐍"}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-heading text-xl font-bold">{r.name}</span>
                    <span className="bg-olive text-white text-xs px-2 py-0.5 font-heading font-semibold">ACTIVE</span>
                  </div>
                  <p className="text-muted text-sm mb-2">{r.species}</p>
                  <div className="flex gap-6 text-sm text-muted">
                    <span>Age: {getAge(r.date_hatched)}</span>
                    {r.weight_grams && <span>Weight: {r.weight_grams}g</span>}
                    {r.sex && <span>Sex: {r.sex}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
