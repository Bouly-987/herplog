"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { Header } from "@/components/header";
import { Camera, Save, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getReptile, updateReptile, uploadPhoto } from "@/lib/api";
import type { Reptile } from "@/lib/types";

export default function EditReptilePage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sex, setSex] = useState<"Male" | "Female" | "Unknown">("Male");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    species: "",
    morph: "",
    date_hatched: "",
    acquisition_date: "",
    weight_grams: "",
    length_cm: "",
    source: "",
    notes: "",
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    getReptile(slug).then((r) => {
      if (!r) { router.push("/reptiles"); return; }
      setForm({
        name: r.name || "",
        species: r.species || "",
        morph: r.morph || "",
        date_hatched: r.date_hatched || "",
        acquisition_date: r.acquisition_date || "",
        weight_grams: r.weight_grams?.toString() || "",
        length_cm: r.length_cm?.toString() || "",
        source: r.source || "",
        notes: r.notes || "",
      });
      setSex((r.sex as "Male" | "Female" | "Unknown") || "Unknown");
      if (r.photo_url) {
        setExistingPhotoUrl(r.photo_url);
        setPhotoPreview(r.photo_url);
      }
      setLoading(false);
    }).catch(() => { router.push("/reptiles"); });
  }, [slug, user, authLoading, router]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setExistingPhotoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.species) {
      setError("Name and species are required");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      let photo_url: string | null = existingPhotoUrl;
      if (photoFile) {
        photo_url = await uploadPhoto(photoFile, "reptiles");
      } else if (!photoPreview) {
        photo_url = null;
      }

      await updateReptile(slug, {
        name: form.name,
        species: form.species,
        morph: form.morph || null,
        sex,
        date_hatched: form.date_hatched || null,
        acquisition_date: form.acquisition_date || null,
        weight_grams: form.weight_grams ? Number(form.weight_grams) : null,
        length_cm: form.length_cm ? Number(form.length_cm) : null,
        source: form.source || null,
        photo_url,
        notes: form.notes || null,
      } as Partial<Reptile>);
      router.push(`/reptiles/${slug}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update reptile";
      setError(message);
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
      <Header
        title="Edit Reptile"
        breadcrumb={[
          { label: "Reptiles", href: "/reptiles" },
          { label: form.name, href: `/reptiles/${slug}` },
          { label: "Edit" },
        ]}
      />
      <form onSubmit={handleSubmit} className="p-10">
        <h2 className="font-heading text-3xl font-bold text-dark mb-1">Edit Reptile</h2>
        <p className="text-sm text-muted mb-8">Update the details for {form.name}.</p>

        {error && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 text-sm font-body mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="space-y-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            {photoPreview ? (
              <div className="w-[200px] h-[200px] relative group">
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover border-2 border-dark" />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 w-7 h-7 bg-dark text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-[200px] h-[200px] border-2 border-dashed border-dark flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white transition-colors"
              >
                <Camera className="w-8 h-8 text-muted" />
                <span className="text-sm text-muted font-medium">Upload Photo</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Species *</label>
              <input type="text" value={form.species} onChange={(e) => handleChange("species", e.target.value)} required className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Name *</label>
              <input type="text" value={form.name} onChange={(e) => handleChange("name", e.target.value)} required className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Morph / Variant</label>
              <input type="text" value={form.morph} onChange={(e) => handleChange("morph", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Sex</label>
              <div className="flex gap-2">
                {(["Male", "Female", "Unknown"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setSex(s)} className={`flex-1 py-2.5 text-sm font-heading font-medium transition-colors ${sex === s ? "bg-dark text-white font-semibold" : "bg-white border-2 border-dark text-dark"}`}>{s}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Date Hatched</label>
              <input type="date" value={form.date_hatched} onChange={(e) => handleChange("date_hatched", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Acquisition Date</label>
              <input type="date" value={form.acquisition_date} onChange={(e) => handleChange("acquisition_date", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Weight (Grams)</label>
              <input type="number" value={form.weight_grams} onChange={(e) => handleChange("weight_grams", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Length (CM)</label>
              <input type="number" value={form.length_cm} onChange={(e) => handleChange("length_cm", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Source / Breeder</label>
              <input type="text" value={form.source} onChange={(e) => handleChange("source", e.target.value)} className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mb-8">
          <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Notes / Description</label>
          <textarea value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} className="w-full h-24 p-4 bg-white border-2 border-dark font-body text-sm outline-none resize-none focus:border-terracotta transition-colors" />
        </div>

        <div className="flex justify-end gap-4 pt-2">
          <Link href={`/reptiles/${slug}`} className="px-8 py-3.5 bg-white border-2 border-dark font-heading text-sm font-semibold text-dark hover:bg-cream transition-colors">Cancel</Link>
          <button type="submit" disabled={saving} className="px-8 py-3.5 bg-terracotta text-white font-heading text-sm font-bold tracking-wide flex items-center gap-2.5 hover:bg-terracotta-light transition-colors disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
