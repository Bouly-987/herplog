"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import {
  Utensils,
  Repeat2,
  SprayCan,
  Stethoscope,
  FileText,
  Download,
  Pencil,
  Loader2,
  Ruler,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getReptile, getActivities, getHealthRecords } from "@/lib/api";
import type { Reptile, Activity, HealthRecord } from "@/lib/types";

function getAge(dob: string | null): string {
  if (!dob) return "—";
  const years = Math.floor((Date.now() - new Date(dob).getTime()) / 31536000000);
  if (years < 1) return "< 1 Year";
  return `${years} Year${years > 1 ? "s" : ""}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const typeIcons: Record<string, React.ElementType> = {
  feeding: Utensils,
  shedding: Repeat2,
  growth: Ruler,
  cleaning: SprayCan,
  handling: Stethoscope,
  weighing: Stethoscope,
  measurement: Stethoscope,
  other: FileText,
};

const typeColors: Record<string, string> = {
  feeding: "text-olive",
  shedding: "text-terracotta",
  growth: "text-olive",
  cleaning: "text-muted",
  handling: "text-terracotta",
  weighing: "text-olive",
  measurement: "text-olive",
  other: "text-muted",
};

export default function ReptileDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reptile, setReptile] = useState<Reptile | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    Promise.all([
      getReptile(slug),
      getActivities(slug, 10),
      getHealthRecords(slug),
    ]).then(([r, a, h]) => {
      setReptile(r);
      setActivities(a);
      setHealthRecords(h);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [slug, user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!reptile) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <p className="text-muted">Reptile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header
        title={reptile.name}
        breadcrumb={[
          { label: "Reptiles", href: "/reptiles" },
          { label: reptile.name },
        ]}
      />

      <div className="p-10">
        {/* Hero Section */}
        <div className="flex gap-8 mb-8">
          <div className="w-80 h-60 bg-gradient-to-br from-olive/20 to-olive/5 border border-border flex items-center justify-center text-7xl shrink-0">
            {reptile.photo_url ? (
              <img src={reptile.photo_url} alt={reptile.name} className="w-full h-full object-cover" />
            ) : "🐍"}
          </div>

          <div className="flex-1 relative">
            <div className="absolute top-0 right-0">
              <button
                onClick={() => router.push(`/reptiles/${reptile.id}/edit`)}
                className="flex items-center gap-2 bg-dark text-white px-4 py-2 text-sm font-heading tracking-wide"
              >
                <Pencil className="w-4 h-4" />
                EDIT PROFILE
              </button>
            </div>

            <h2 className="font-heading text-4xl font-bold text-dark mb-2">{reptile.name}</h2>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-muted text-lg">{reptile.species}</span>
              <span className="bg-olive text-white text-xs px-2 py-0.5 font-heading font-semibold tracking-wide">
                ACTIVE
              </span>
            </div>

            <div className="flex gap-10 mb-8">
              <div>
                <p className="text-xs font-heading tracking-widest text-muted mb-1">AGE</p>
                <p className="font-heading font-bold text-dark">{getAge(reptile.date_hatched)}</p>
              </div>
              {reptile.date_hatched && (
                <div>
                  <p className="text-xs font-heading tracking-widest text-muted mb-1">HATCHED</p>
                  <p className="font-heading font-bold text-dark">{new Date(reptile.date_hatched).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</p>
                </div>
              )}
              {reptile.sex && (
                <div>
                  <p className="text-xs font-heading tracking-widest text-muted mb-1">SEX</p>
                  <p className="font-heading font-bold text-dark capitalize">{reptile.sex}</p>
                </div>
              )}
              {reptile.morph && (
                <div>
                  <p className="text-xs font-heading tracking-widest text-muted mb-1">MORPH</p>
                  <p className="font-heading font-bold text-dark">{reptile.morph}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => router.push(`/activity?reptile=${reptile.id}`)}
                className="bg-terracotta text-white px-5 py-2.5 font-heading text-sm tracking-wide font-semibold"
              >
                LOG ACTIVITY
              </button>
              <button
                onClick={() => router.push(`/health?reptile=${reptile.id}`)}
                className="border border-border px-5 py-2.5 font-heading text-sm tracking-wide font-semibold text-dark flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                HEALTH REPORT
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border mb-8" />

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-6 mb-10">
          <div className="p-6 bg-dark text-white border border-dark">
            <p className="text-xs font-heading tracking-widest text-white/60 mb-2">WEIGHT</p>
            <p className="font-heading text-3xl font-bold mb-1">{reptile.weight_grams ? `${reptile.weight_grams} g` : "—"}</p>
          </div>
          <div className="p-6 bg-card border border-border">
            <p className="text-xs font-heading tracking-widest text-muted mb-2">LENGTH</p>
            <p className="font-heading text-3xl font-bold text-dark mb-1">{reptile.length_cm ? `${reptile.length_cm} cm` : "—"}</p>
          </div>
          <div className="p-6 bg-card border border-border">
            <p className="text-xs font-heading tracking-widest text-muted mb-2">ACTIVITIES</p>
            <p className="font-heading text-3xl font-bold text-dark mb-1">{activities.length}</p>
          </div>
          <div className="p-6 bg-card border border-border">
            <p className="text-xs font-heading tracking-widest text-muted mb-2">HEALTH RECORDS</p>
            <p className="font-heading text-3xl font-bold text-dark mb-1">{healthRecords.length}</p>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-2 gap-8">
          {/* Activity History */}
          <div>
            <h3 className="font-heading text-xl font-bold text-dark mb-5">Activity History</h3>
            {activities.length === 0 ? (
              <div className="border border-border bg-card p-8 text-center text-muted">No activities logged yet</div>
            ) : (
              <div className="border border-border bg-card divide-y divide-border">
                {activities.map((entry) => {
                  const Icon = typeIcons[entry.type] || FileText;
                  const color = typeColors[entry.type] || "text-muted";
                  return (
                    <div key={entry.id} className="flex items-start gap-4 p-5">
                      <div className={`w-10 h-10 border border-border flex items-center justify-center shrink-0 ${color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-bold text-dark capitalize">{entry.type}</p>
                        <p className="text-sm text-muted">{entry.title}</p>
                      </div>
                      <p className="text-sm text-muted shrink-0">{formatDate(entry.log_date)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Veterinary Notes */}
          <div>
            <h3 className="font-heading text-xl font-bold text-dark mb-5">Health Records</h3>
            {healthRecords.length === 0 ? (
              <div className="border border-border bg-card p-8 text-center text-muted">No health records yet</div>
            ) : (
              <div className="border border-border bg-card divide-y divide-border">
                {healthRecords.map((record) => (
                  <div key={record.id} className="flex items-start gap-3 p-5">
                    <div className={`w-2.5 h-2.5 mt-1.5 shrink-0 ${record.status === "clear" ? "bg-olive" : "bg-terracotta"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-dark text-sm">{record.title}</p>
                      {record.description && <p className="text-sm text-muted">{record.description}</p>}
                      <p className="text-sm text-muted">{formatDate(record.record_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
