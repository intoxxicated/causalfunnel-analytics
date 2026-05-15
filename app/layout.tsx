import "./globals.css";
import type { Metadata } from "next";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "CausalFunnel Analytics",
  description: "Simple user analytics — sessions and click heatmaps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <NavBar />
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
        <footer className="max-w-6xl mx-auto px-6 py-10 text-xs text-white/40 flex items-center justify-between">
          <span>Built with Next.js · MongoDB · Tailwind</span>
          <span>CausalFunnel Analytics</span>
        </footer>
      </body>
    </html>
  );
}
