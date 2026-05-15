"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/demo", label: "Demo" },
  { href: "/dashboard", label: "Sessions" },
  { href: "/dashboard/heatmap", label: "Heatmap" },
];

export default function NavBar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-[#070a1a]/70 backdrop-blur-xl">
      <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-accent to-accent2 shadow-glow">
            <span className="absolute inset-0 rounded-md bg-gradient-to-br from-accent to-accent2 blur-md opacity-50 group-hover:opacity-80 transition" />
            <svg viewBox="0 0 24 24" className="relative h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 19V9" /><path d="M10 19V5" /><path d="M16 19v-7" /><path d="M22 19H2" />
            </svg>
          </span>
          <span className="font-semibold text-white tracking-tight">CausalFunnel</span>
          <span className="text-white/40 hidden sm:inline">· Analytics</span>
        </Link>

        <div className="flex gap-1 text-sm">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative px-3 py-1.5 rounded-md transition ${
                  active ? "text-white" : "text-white/65 hover:text-white"
                }`}
              >
                {active && (
                  <span className="absolute inset-0 rounded-md bg-white/10 ring-1 ring-white/10" />
                )}
                <span className="relative">{l.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
