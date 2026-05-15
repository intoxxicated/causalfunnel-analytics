"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Skeleton } from "@/components/Skeleton";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

interface UrlRow {
  url: string;
  clicks: number;
}
interface Point {
  x?: number;
  y?: number;
  viewport_w?: number;
  viewport_h?: number;
}

const CANVAS_W = 1200;
const CANVAS_H = 800;

type Mode = "heat" | "dots";

export default function HeatmapPage() {
  const [urls, setUrls] = useState<UrlRow[] | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [points, setPoints] = useState<Point[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("heat");
  const [intensity, setIntensity] = useState(0.7);
  const [radius, setRadius] = useState(36);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    fetch("/api/heatmap")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setErr(d.error);
        else {
          setUrls(d.urls);
          if (d.urls && d.urls.length > 0) setSelected(d.urls[0].url);
        }
      })
      .catch((e) => setErr(String(e)));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setPoints(null);
    fetch(`/api/heatmap?url=${encodeURIComponent(selected)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setErr(d.error);
        else setPoints(d.points);
      })
      .catch((e) => setErr(String(e)));
  }, [selected]);

  const scaled = useMemo(() => {
    if (!points) return [];
    return points
      .filter((p) => typeof p.x === "number" && typeof p.y === "number")
      .map((p) => {
        const vw = p.viewport_w || CANVAS_W;
        const vh = p.viewport_h || CANVAS_H;
        return {
          x: ((p.x as number) / vw) * CANVAS_W,
          y: ((p.y as number) / vh) * CANVAS_H,
        };
      });
  }, [points]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === "dots" || scaled.length === 0) return;

    // Build intensity layer on offscreen buffer
    const off = document.createElement("canvas");
    off.width = canvas.width;
    off.height = canvas.height;
    const octx = off.getContext("2d");
    if (!octx) return;

    for (const p of scaled) {
      const g = octx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      g.addColorStop(0, `rgba(0,0,0,${intensity})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = g;
      octx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
    }

    const img = octx.getImageData(0, 0, off.width, off.height);
    const data = img.data;
    // Colorize alpha → heat
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;
      const t = a / 255;
      const [r, g, b] = heatColor(t);
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = Math.min(255, Math.round(a * 1.1));
    }
    ctx.putImageData(img, 0, 0);
  }, [scaled, mode, intensity, radius]);

  return (
    <div className="space-y-6">
      <div className="animate-fadeUp">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Heatmap</h1>
        <p className="text-white/60 text-sm mt-1">Click positions for a selected page URL.</p>
      </div>

      {err && <ErrorState error={err} />}

      <div className="glass rounded-xl p-4 animate-fadeUp">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-xs uppercase tracking-wider text-white/50">Page URL</label>
          <div className="relative flex-1 min-w-[260px] max-w-xl">
            <select
              className="w-full appearance-none bg-white/5 border border-white/10 rounded-lg px-3 py-2 pr-9 text-sm text-white focus:outline-none focus:border-accent/50"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              disabled={!urls}
            >
              {!urls && <option>Loading…</option>}
              {urls && urls.length === 0 && <option>No click data yet</option>}
              {urls &&
                urls.map((u) => (
                  <option key={u.url} value={u.url}>
                    {u.url} — {u.clicks} clicks
                  </option>
                ))}
            </select>
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
          </div>

          <div className="flex items-center gap-1 ml-auto bg-white/5 rounded-lg p-1 border border-white/10">
            {(["heat", "dots"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-md text-xs transition ${
                  mode === m
                    ? "bg-gradient-to-r from-accent to-accent2 text-white shadow-glow"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {m === "heat" ? "Heatmap" : "Dots"}
              </button>
            ))}
          </div>

          {points && (
            <span className="text-xs text-white/55">
              {scaled.length} click{scaled.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {mode === "heat" && (
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <label className="text-xs text-white/60 flex items-center gap-3">
              <span className="w-20">Radius</span>
              <input
                type="range"
                min={12}
                max={80}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="flex-1 accent-[#7c8cff]"
              />
              <span className="w-10 text-right tabular-nums text-white/70">{radius}px</span>
            </label>
            <label className="text-xs text-white/60 flex items-center gap-3">
              <span className="w-20">Intensity</span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="flex-1 accent-[#7c8cff]"
              />
              <span className="w-10 text-right tabular-nums text-white/70">{intensity.toFixed(2)}</span>
            </label>
          </div>
        )}
      </div>

      <div className="glass rounded-xl overflow-hidden animate-fadeUp" style={{ animationDelay: "60ms" }}>
        {!points && !err && (
          <div className="p-6">
            <Skeleton className="w-full" style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }} />
          </div>
        )}

        {points && (
          <div
            className="relative mx-auto dotted"
            style={{ width: "100%", maxWidth: CANVAS_W, aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="absolute inset-0 w-full h-full"
            />
            {mode === "dots" && (
              <svg
                viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
              >
                {scaled.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r={16} fill="#ff5577" opacity={0.18} />
                    <circle cx={p.x} cy={p.y} r={6} fill="#ff7799" opacity={0.85} />
                  </g>
                ))}
              </svg>
            )}
            {scaled.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-white/50 text-sm">
                No click points for this URL yet.
              </div>
            )}
          </div>
        )}

        {points && (
          <div className="px-4 py-3 border-t border-white/5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>Low</span>
              <span className="inline-block h-2 w-40 rounded-full" style={{ background: "linear-gradient(90deg,#1a2a6c 0%,#3b7dd8 20%,#7adfa8 45%,#ffd166 70%,#ef476f 100%)" }} />
              <span>High</span>
            </div>
            <div className="text-[11px] text-white/45">
              Coordinates are normalized from each event&apos;s viewport to {CANVAS_W}×{CANVAS_H}.
            </div>
          </div>
        )}
      </div>

      {urls && urls.length === 0 && !err && (
        <EmptyState
          title="No click data yet"
          description="Click around on the demo page to generate clicks, then come back."
          cta={{ href: "/demo", label: "Open the demo page" }}
        />
      )}
    </div>
  );
}

function heatColor(t: number): [number, number, number] {
  // t in [0,1]
  // gradient stops: deep blue → blue → cyan-green → yellow → red
  const stops: Array<[number, [number, number, number]]> = [
    [0.0, [26, 42, 108]],
    [0.2, [59, 125, 216]],
    [0.45, [122, 223, 168]],
    [0.7, [255, 209, 102]],
    [1.0, [239, 71, 111]],
  ];
  let lo = stops[0];
  let hi = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i][0] && t <= stops[i + 1][0]) {
      lo = stops[i];
      hi = stops[i + 1];
      break;
    }
  }
  const span = hi[0] - lo[0] || 1;
  const k = (t - lo[0]) / span;
  return [
    Math.round(lo[1][0] + (hi[1][0] - lo[1][0]) * k),
    Math.round(lo[1][1] + (hi[1][1] - lo[1][1]) * k),
    Math.round(lo[1][2] + (hi[1][2] - lo[1][2]) * k),
  ];
}
