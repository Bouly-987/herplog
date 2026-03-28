"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

const authRoutes = ["/login", "/signup", "/forgot-password"];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuth = authRoutes.includes(pathname);

  if (isAuth) {
    return <>{children}</>;
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
