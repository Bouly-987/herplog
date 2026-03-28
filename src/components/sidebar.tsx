"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Heart,
  Activity,
  Zap,
  Bell,
  Wrench,
  Image,
  TrendingUp,
  Leaf,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navItems = [
  { label: "Dashboard", icon: LayoutGrid, href: "/" },
  { label: "Reptiles", icon: Heart, href: "/reptiles" },
  { label: "Health", icon: Activity, href: "/health" },
  { label: "Activity Log", icon: Zap, href: "/activity" },
  { label: "Reminders", icon: Bell, href: "/reminders" },
  { label: "Maintenance", icon: Wrench, href: "/maintenance" },
  { label: "Gallery", icon: Image, href: "/gallery" },
  { label: "Growth", icon: TrendingUp, href: "/growth" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email || "User";
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <aside className="w-60 bg-dark text-white flex flex-col h-full shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 pt-6 pb-8">
        <Leaf className="w-6 h-6 text-olive" />
        <span className="font-heading text-lg font-semibold tracking-widest">
          HerpLog
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-1 px-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-heading transition-colors ${
                isActive
                  ? "bg-terracotta text-cream font-semibold"
                  : "text-muted hover:text-white hover:bg-dark-hover"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
        <div className="mt-auto" />
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-heading transition-colors mt-4 ${
            pathname === "/settings"
              ? "bg-terracotta text-cream font-semibold"
              : "text-muted hover:text-white hover:bg-dark-hover"
          }`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
      </nav>

      {/* User */}
      <div className="px-6 py-4 border-t border-border-dark flex items-center gap-3 mt-4">
        <div className="w-9 h-9 rounded-full bg-olive flex items-center justify-center text-sm font-semibold text-cream">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{displayName}</p>
          <p className="text-xs text-muted">Keeper</p>
        </div>
        <button onClick={handleSignOut} className="text-muted hover:text-white transition-colors" title="Sign out">
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
