"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Skeleton, SkeletonRow } from "@/components/Skeleton";
import StatCard from "@/components/StatCard";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

interface SessionRow {
  session_id: string;
  total_events: number;
  page_views: number;
  clicks: number;
  first_seen: string;
  last_seen: string;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function SessionsPage() {
  const [rows, setRows] = useState<SessionRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d.error) setErr(d.error);
        else setRows(d.sessions);
      })
      .catch((e) => !cancelled && setErr(String(e)));
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    if (!rows) return null;
    const totalSessions = rows.length;
    const totalEvents = rows.reduce((a, r) => a + r.total_events, 0);
    const totalClicks = rows.reduce((a, r) => a + r.clicks, 0);
    const totalViews = rows.reduce((a, r) => a + r.page_views, 0);
    return { totalSessions, totalEvents, totalClicks, totalViews };
  }, [rows]);

  const filtered = useMemo(() => {
    if (!rows) return null;
    if (!q.trim()) return rows;
    const term = q.trim().toLowerCase();
    return rows.filter((r) => r.session_id.toLowerCase().includes(term));
  }, [rows, q]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3 flex-wrap animate-fadeUp">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Sessions</h1>
          <p className="text-white/60 text-sm mt-1">All tracked sessions, most recent first.</p>
        </div>
        <Link
          href="/demo"
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm hover:bg-white/10 transition"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          Generate test traffic
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats ? (
          <>
            <StatCard label="Sessions" value={stats.totalSessions.toLocaleString()} />
            <StatCard label="Events" value={stats.totalEvents.toLocaleString()} />
            <StatCard label="Page views" value={stats.totalViews.toLocaleString()} />
            <StatCard label="Clicks" value={stats.totalClicks.toLocaleString()} />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-5 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-20" />
            </div>
          ))
        )}
      </div>

      {err && <ErrorState error={err} />}

      {!err && (
        <>
          <div className="flex items-center gap-2 animate-fadeUp">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
              <input
                placeholder="Filter by session id…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none focus:border-accent/50"
              />
            </div>
            {rows && (
              <div className="text-xs text-white/50 ml-1">{(filtered?.length ?? 0)} of {rows.length}</div>
            )}
          </div>

          <div className="glass rounded-xl overflow-hidden animate-fadeUp" style={{ animationDelay: "60ms" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/60 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left p-3 font-medium">Session</th>
                    <th className="text-right p-3 font-medium">Events</th>
                    <th className="text-right p-3 font-medium">Page views</th>
                    <th className="text-right p-3 font-medium">Clicks</th>
                    <th className="text-left p-3 font-medium">First seen</th>
                    <th className="text-left p-3 font-medium">Last seen</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody>
                  {!rows && Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
                  {filtered && filtered.length === 0 && rows && rows.length > 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-white/50 text-sm">
                        No sessions match “{q}”.
                      </td>
                    </tr>
                  )}
                  {filtered &&
                    filtered.map((r, i) => (
                      <tr
                        key={r.session_id}
                        className="border-t border-white/5 hover:bg-white/[0.03] transition group animate-fadeUp"
                        style={{ animationDelay: `${i * 25}ms` }}
                      >
                        <td className="p-3">
                          <Link
                            href={`/dashboard/sessions/${r.session_id}`}
                            className="font-mono text-white hover:text-accent transition flex items-center gap-2"
                          >
                            <span className="h-2 w-2 rounded-full bg-emerald-400/80 group-hover:animate-pulseDot" />
                            {r.session_id.slice(0, 8)}…{r.session_id.slice(-4)}
                          </Link>
                        </td>
                        <td className="p-3 text-right tabular-nums text-white">{r.total_events}</td>
                        <td className="p-3 text-right tabular-nums text-white/80">{r.page_views}</td>
                        <td className="p-3 text-right tabular-nums text-white/80">{r.clicks}</td>
                        <td className="p-3 text-white/60 text-xs whitespace-nowrap">{new Date(r.first_seen).toLocaleString()}</td>
                        <td className="p-3 text-white/80 text-xs whitespace-nowrap">{timeAgo(r.last_seen)}</td>
                        <td className="p-3 text-right">
                          <Link
                            href={`/dashboard/sessions/${r.session_id}`}
                            className="text-white/40 group-hover:text-white transition"
                            aria-label="open session"
                          >
                            →
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {rows && rows.length === 0 && (
            <EmptyState
              title="No sessions yet"
              description="Open the demo page and click around — events will show up here."
              cta={{ href: "/demo", label: "Open the demo page" }}
            />
          )}
        </>
      )}
    </div>
  );
}
