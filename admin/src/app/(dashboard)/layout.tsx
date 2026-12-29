"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";

const emptySubscribe = () => () => {};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(localStorage.getItem("admin_token")),
    () => false
  );
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router, pathname]);

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-[#050505]" />; // Loading skeleton
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex overflow-hidden">
      <CommandPalette />
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Topbar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-8 lg:p-12 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}
