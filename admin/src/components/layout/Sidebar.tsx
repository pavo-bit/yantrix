"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavGroup = {
  title: string;
  items: { label: string; href: string; readonly?: boolean }[];
};

const navigation: NavGroup[] = [
  {
    title: "Dashboard",
    items: [
      { label: "Operations Center", href: "/" },
    ],
  },
  {
    title: "Website CMS",
    items: [
      { label: "Hero", href: "/cms/hero", readonly: true },
      { label: "Selected Works", href: "/cms/works" },
      { label: "Capabilities", href: "/cms/capabilities" },
      { label: "Discovery Portal", href: "/cms/discovery" },
    ],
  },
  {
    title: "Studio",
    items: [
      { label: "Projects", href: "/ops/projects" },
      { label: "Clients", href: "/ops/clients" },
      { label: "Meetings", href: "/ops/meetings" },
      { label: "Media", href: "/ops/media" },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Analytics", href: "/insights/analytics" },
      { label: "Logs", href: "/insights/logs" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/system/settings" },
      { label: "Users", href: "/system/users" },
      { label: "Security", href: "/system/security" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-white/5 bg-[#050505] flex flex-col h-screen shrink-0 relative z-20">
      <div className="p-8 border-b border-white/5 flex flex-col gap-1">
        <h2 className="font-serif text-2xl tracking-wide font-light text-white">STUDIO</h2>
        <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-electric-cyan)]">OS v2.0</p>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-8 custom-scrollbar">
        {navigation.map((group) => (
          <div key={group.title}>
            <h3 className="px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 mb-3">
              {group.title}
            </h3>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center justify-between px-4 py-2.5 rounded-sm transition-all duration-300 ${
                      isActive 
                        ? "bg-white/10 text-white" 
                        : "text-white/60 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="font-mono text-xs tracking-wider">{item.label}</span>
                    {item.readonly && (
                      <span className="font-mono text-[9px] uppercase tracking-widest px-1.5 py-0.5 border border-white/10 rounded-sm text-white/40">
                        RO
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}
