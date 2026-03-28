"use client";

import { useState, useRef, FormEvent } from "react";
import { Header } from "@/components/header";
import { Camera, Save, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { createReptile, uploadPhoto } from "@/lib/api";

export default function AddReptilePage() {
  const router = useRouter();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sex, setSex] = useState<"Male" | "Female" | "Unknown">("Male");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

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
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.species) {
      setError("Name and species are required");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      let photo_url: string | null = null;
      if (photoFile) {
        photo_url = await uploadPhoto(photoFile, "reptiles");
      }

      await createReptile({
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
      });
      router.push("/reptiles");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create reptile";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full">
      <Header
        title="Add New Reptile"
        breadcrumb={[
          { label: "Reptiles", href: "/reptiles" },
          { label: "Add New" },
        ]}
      />
      <form onSubmit={handleSubmit} className="p-10">
        <h2 className="font-heading text-3xl font-bold text-dark mb-1">Add New Reptile</h2>
        <p className="text-sm text-muted mb-8">Fill in the details below to register a new reptile in your collection.</p>

        {error && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 text-sm font-body mb-6">
            {error}
          </div>
        )}

        {/* Two Column Form */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Left Column */}
          <div className="space-y-5">
            {/* Photo Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            {photoPreview ? (
              <div className="w-[200px] h-[200px] relative group">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-full object-cover border-2 border-dark"
                />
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

            {/* Species */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Species *</label>
              <input
                type="text"
                placeholder="e.g. Ball Python"
                value={form.species}
                onChange={(e) => handleChange("species", e.target.value)}
                required
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Common Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Name *</label>
              <input
                type="text"
                placeholder="e.g. Artemis"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Morph */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Morph / Variant</label>
              <input
                type="text"
                placeholder="e.g. Amazon Basin"
                value={form.morph}
                onChange={(e) => handleChange("morph", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Sex */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Sex</label>
              <div className="flex gap-2">
                {(["Male", "Female", "Unknown"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSex(s)}
                    className={`flex-1 py-2.5 text-sm font-heading font-medium transition-colors ${
                      sex === s
                        ? "bg-dark text-white font-semibold"
                        : "bg-white border-2 border-dark text-dark"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            {/* Date Hatched */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Date Hatched</label>
              <input
                type="date"
                value={form.date_hatched}
                onChange={(e) => handleChange("date_hatched", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Acquisition Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Acquisition Date</label>
              <input
                type="date"
                value={form.acquisition_date}
                onChange={(e) => handleChange("acquisition_date", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Weight */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Weight (Grams)</label>
              <input
                type="number"
                placeholder="e.g. 450"
                value={form.weight_grams}
                onChange={(e) => handleChange("weight_grams", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Length */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Length (CM)</label>
              <input
                type="number"
                placeholder="e.g. 120"
                value={form.length_cm}
                onChange={(e) => handleChange("length_cm", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>

            {/* Source */}
            <div className="space-y-1.5">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Source / Breeder</label>
              <input
                type="text"
                placeholder="e.g. Reptile Expo 2023"
                value={form.source}
                onChange={(e) => handleChange("source", e.target.value)}
                className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5 mb-8">
          <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Notes / Description</label>
          <textarea
            placeholder="Add any notes about this reptile, health history, temperament..."
            value={form.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
            className="w-full h-24 p-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none resize-none focus:border-terracotta transition-colors"
          />
        </div>

        {/* Action Bar */}
        <div className="flex justify-end gap-4 pt-2">
          <Link
            href="/reptiles"
            className="px-8 py-3.5 bg-white border-2 border-dark font-heading text-sm font-semibold text-dark hover:bg-cream transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3.5 bg-terracotta text-white font-heading text-sm font-bold tracking-wide flex items-center gap-2.5 hover:bg-terracotta-light transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading && photoFile ? "Uploading..." : "Save Reptile"}
          </button>
        </div>
      </form>
    </div>
  );
}
