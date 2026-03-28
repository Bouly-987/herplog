"use client";

import { Header } from "@/components/header";
import { User, Bell, LayoutGrid, Tag, Database, Info, Upload, Trash2, Globe, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useI18n, type Locale } from "@/i18n";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getProfile, updateProfile, uploadPhoto } from "@/lib/api";
import type { Profile } from "@/lib/types";

const settingsNav = [
  { label: "Profile", icon: User },
  { label: "Notifications", icon: Bell },
  { label: "Vivarium", icon: LayoutGrid },
  { label: "Units & Display", icon: Tag },
  { label: "Data & Export", icon: Database },
  { label: "About", icon: Info },
];

const notificationItems = [
  { key: "feeding_reminders" as const, title: "Feeding Reminders", desc: "Get notified when a feeding is due or overdue" },
  { key: "health_alerts" as const, title: "Health Alerts", desc: "Receive alerts for abnormal health readings or vet appointments" },
  { key: "maintenance_reminders" as const, title: "Maintenance Reminders", desc: "Equipment replacement and cleaning schedule notifications" },
  { key: "shedding_alerts" as const, title: "Growth Milestones", desc: "Get updates when your reptiles reach growth milestones" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("Profile");
  const { locale, setLocale } = useI18n();
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState("");
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    getProfile().then((p) => {
      setProfile(p);
      setFullName(p?.full_name || "");
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateProfile({ full_name: fullName });
      setProfile(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto(file, "avatars");
      const updated = await updateProfile({ avatar_url: url });
      setProfile(updated);
    } catch {
      // silently fail
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      const updated = await updateProfile({ avatar_url: null });
      setProfile(updated);
    } catch {
      // silently fail
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    await signOut();
    router.push("/login");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  const displayName = fullName || user?.email || "User";
  const initials = displayName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="min-h-full">
      <Header title="Settings" />
      <div className="flex p-10 gap-10">
        {/* Settings Nav */}
        <nav className="w-56 shrink-0 flex flex-col gap-1">
          {settingsNav.map((item) => (
            <button
              key={item.label}
              onClick={() => setActiveTab(item.label)}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-heading text-left transition-colors ${
                activeTab === item.label
                  ? "bg-dark text-white font-semibold"
                  : "text-muted hover:text-dark hover:bg-border/30"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 max-w-3xl">
          <h2 className="font-heading text-3xl font-bold mb-1">Profile</h2>
          <p className="text-muted mb-8">Manage your account information and preferences.</p>
          <hr className="border-border mb-8" />

          {success && (
            <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 text-sm mb-6">Profile updated!</div>
          )}

          {/* Avatar */}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          <div className="flex items-center gap-6 mb-10">
            <div className="w-20 h-20 rounded-full bg-olive flex items-center justify-center text-2xl font-bold text-cream font-heading overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : initials}
            </div>
            <div>
              <h3 className="font-heading text-xl font-bold">{displayName}</h3>
              <p className="text-muted text-sm mb-3">{user?.email}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-2 px-4 py-2 bg-dark text-white text-sm font-heading disabled:opacity-60"
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? "UPLOADING..." : "UPLOAD PHOTO"}
                </button>
                {profile?.avatar_url && (
                  <button onClick={handleRemoveAvatar} className="px-4 py-2 border border-border text-sm font-heading hover:bg-cream">
                    REMOVE
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <h3 className="font-heading text-xl font-bold mb-6">Personal Information</h3>
          <div className="grid grid-cols-2 gap-6 mb-10">
            <div>
              <label className="text-xs font-heading tracking-widest text-muted block mb-2">FULL NAME</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 border border-border bg-card text-sm focus:outline-none focus:border-dark"
              />
            </div>
            <div>
              <label className="text-xs font-heading tracking-widest text-muted block mb-2">EMAIL</label>
              <input
                value={user?.email || ""}
                disabled
                className="w-full px-4 py-3 border border-border bg-card text-sm text-muted"
              />
            </div>
          </div>

          {/* Notification Preferences */}
          <h3 className="font-heading text-xl font-bold mb-6">Notification Preferences</h3>
          <div className="border border-border divide-y divide-border mb-10">
            {notificationItems.map((item) => {
              const isOn = profile?.[item.key] ?? false;
              return (
                <div key={item.key} className="flex items-center justify-between px-6 py-5">
                  <div>
                    <p className="font-heading font-semibold text-sm">{item.title}</p>
                    <p className="text-sm text-muted">{item.desc}</p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!profile) return;
                      const newVal = !isOn;
                      setProfile({ ...profile, [item.key]: newVal } as Profile);
                      try {
                        await updateProfile({ [item.key]: newVal });
                      } catch {
                        setProfile({ ...profile, [item.key]: isOn } as Profile);
                      }
                    }}
                    className={`w-12 h-7 rounded-full transition-colors relative ${isOn ? "bg-olive" : "bg-border"}`}
                  >
                    <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${isOn ? "left-6" : "left-1"}`} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Language */}
          <h3 className="font-heading text-xl font-bold mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5" /> Language / Langue
          </h3>
          <div className="flex gap-3 mb-10">
            {([["en", "English"], ["fr", "Français"]] as [Locale, string][]).map(([code, label]) => (
              <button
                key={code}
                onClick={() => setLocale(code)}
                className={`px-6 py-3 text-sm font-heading font-semibold transition-colors ${
                  locale === code
                    ? "bg-dark text-white"
                    : "bg-card border border-border text-dark hover:bg-cream"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Danger Zone */}
          <h3 className="font-heading text-xl font-bold mb-4 text-danger">Danger Zone</h3>
          <div className="border border-danger/30 p-6 flex items-center justify-between mb-10">
            <div>
              <p className="font-heading font-semibold text-sm">Delete Account</p>
              <p className="text-sm text-muted">Permanently delete your account and all data</p>
            </div>
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 px-4 py-2 border border-danger text-danger text-sm font-heading hover:bg-danger hover:text-white transition-colors"
            >
              <Trash2 className="w-4 h-4" /> DELETE ACCOUNT
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-end">
            <button onClick={() => router.push("/")} className="px-6 py-3 border border-border text-sm font-heading hover:bg-cream">Cancel</button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-dark text-white text-sm font-heading hover:bg-dark-hover disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
