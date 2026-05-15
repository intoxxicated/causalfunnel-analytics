"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/Skeleton";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

interface Event {
  session_id: string;
  type: "page_view" | "click";
  url: string;
  timestamp: string;
  x?: number;
  y?: number;
  target_tag?: string;
  target_text?: string;
  referrer?: string;
  viewport_w?: number;
  viewport_h?: number;
}

function fmtDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${s % 60}s`;
}

export default function SessionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [events, setEvents] = useState<Event[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetch(`/api/sessions/${id}/events`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d.error) setErr(d.error);
        else setEvents(d.events);
      })
      .catch((e) => !cancelled && setErr(String(e)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const summary = useMemo(() => {
    if (!events || events.length === 0) return null;
    const first = new Date(events[0].timestamp).getTime();
    const last = new Date(events[events.length - 1].timestamp).getTime();
    const pageViews = events.filter((e) => e.type === "page_view").length;
    const clicks = events.filter((e) => e.type === "click").length;
    const urls = new Set(events.map((e) => e.url)).size;
    return { duration: last - first, pageViews, clicks, urls };
  }, [events]);

  return (
    <div className="space-y-6">
      <div className="animate-fadeUp">
        <Link href="/dashboard" className="text-sm text-white/60 hover:text-white inline-flex items-center gap-1">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          Back to sessions
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-white tracking-tight">
          Session <span className="font-mono text-white/80">{id?.slice(0, 8)}…{id?.slice(-4)}</span>
        </h1>
        <div className="mt-1 text-xs text-white/50 font-mono break-all">{id}</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summary ? (
          <>
            <div className="glass rounded-xl p-4 animate-fadeUp">
              <div className="text-xs uppercase tracking-wider text-white/50">Duration</div>
              <div className="mt-1 text-xl font-semibold text-white tabular-nums">{fmtDuration(summary.duration)}</div>
            </div>
            <div className="glass rounded-xl p-4 animate-fadeUp" style={{ animationDelay: "40ms" }}>
              <div className="text-xs uppercase tracking-wider text-white/50">Page views</div>
              <div className="mt-1 text-xl font-semibold text-white tabular-nums">{summary.pageViews}</div>
            </div>
            <div className="glass rounded-xl p-4 animate-fadeUp" style={{ animationDelay: "80ms" }}>
              <div className="text-xs uppercase tracking-wider text-white/50">Clicks</div>
              <div className="mt-1 text-xl font-semibold text-white tabular-nums">{summary.clicks}</div>
            </div>
            <div className="glass rounded-xl p-4 animate-fadeUp" style={{ animationDelay: "120ms" }}>
              <div className="text-xs uppercase tracking-wider text-white/50">Unique pages</div>
              <div className="mt-1 text-xl font-semibold text-white tabular-nums">{summary.urls}</div>
            </div>
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          ))
        )}
      </div>

      {err && <ErrorState error={err} />}

      {events && events.length === 0 && !err && (
        <EmptyState title="No events for this session yet" />
      )}

      {!events && !err && (
        <div className="glass rounded-xl p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      )}

      {events && events.length > 0 && (
        <div className="glass rounded-xl p-5 animate-fadeUp" style={{ animationDelay: "120ms" }}>
          <div className="text-xs uppercase tracking-wider text-white/50 mb-4">User journey</div>
          <ol className="relative space-y-3">
            <span className="absolute left-[7px] top-1.5 bottom-1.5 w-px bg-gradient-to-b from-accent/40 via-white/10 to-transparent" />
            {events.map((e, i) => (
              <li
                key={i}
                className="relative pl-7 animate-fadeUp"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <span
                  className={`absolute left-0 top-2 h-3.5 w-3.5 rounded-full ring-4 ring-[#070a1a] ${
                    e.type === "click"
                      ? "bg-gradient-to-br from-emerald-300 to-emerald-500"
                      : "bg-gradient-to-br from-accent to-accent2"
                  }`}
                />
                <div className="rounded-lg bg-white/[0.03] border border-white/5 px-3 py-2 hover:border-white/15 transition">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          e.type === "click"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/20"
                            : "bg-accent/15 text-accent border border-accent/20"
                        }`}
                      >
                        {e.type === "click" ? "Click" : "Page view"}
                      </span>
                      {e.type === "click" && (
                        <span className="text-xs text-white/55 font-mono">
                          ({e.x}, {e.y}) {e.target_tag && <span className="text-white/40">&lt;{e.target_tag}&gt;</span>}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-white/50 font-mono">
                      {new Date(e.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-xs text-white/70 mt-1 break-all">{e.url}</div>
                  {e.target_text && (
                    <div className="text-xs text-white/55 mt-1 italic">“{e.target_text}”</div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
