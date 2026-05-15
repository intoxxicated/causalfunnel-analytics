import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="relative pt-10 pb-6">
        <div className="absolute inset-0 -z-10 bg-hero-glow pointer-events-none" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70 animate-fadeUp">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulseDot" />
          Live tracker · session-aware
        </div>
        <h1 className="mt-5 text-4xl sm:text-5xl font-semibold tracking-tight text-white animate-fadeUp" style={{ animationDelay: "60ms" }}>
          Understand <span className="gradient-text">user behavior</span><br className="hidden sm:block" /> with one tiny script.
        </h1>
        <p className="mt-4 max-w-2xl text-white/65 leading-relaxed animate-fadeUp" style={{ animationDelay: "120ms" }}>
          A lightweight tracker captures <code className="px-1.5 py-0.5 bg-white/10 rounded text-white/90">page_view</code> and
          <code className="px-1.5 py-0.5 bg-white/10 rounded ml-1 text-white/90">click</code> events, stores them in MongoDB,
          and surfaces session journeys and click heatmaps in a clean dashboard.
        </p>
        <div className="mt-7 flex flex-wrap gap-3 animate-fadeUp" style={{ animationDelay: "180ms" }}>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-accent to-accent2 text-white text-sm font-medium shadow-glow hover:brightness-110 transition"
          >
            Try the demo page
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm hover:bg-white/10 transition"
          >
            Open dashboard
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        {[
          {
            href: "/demo",
            title: "Demo Page",
            desc: "Generate sample traffic. The tracker auto-loads here.",
            icon: (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 3h7v7" /><path d="M21 3l-9 9" /><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" /></svg>
            ),
          },
          {
            href: "/dashboard",
            title: "Sessions",
            desc: "Browse sessions and replay the user journey step-by-step.",
            icon: (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            ),
          },
          {
            href: "/dashboard/heatmap",
            title: "Heatmap",
            desc: "Pick a page URL and see where users click, rendered as a heat map.",
            icon: (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="7" cy="7" r="3" /><circle cx="17" cy="9" r="4" /><circle cx="10" cy="17" r="2" /></svg>
            ),
          },
        ].map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className="group glass rounded-xl p-5 hover:border-accent/40 hover:shadow-glow transition animate-fadeUp"
            style={{ animationDelay: `${100 + i * 80}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-accent/30 to-accent2/30 border border-white/10 flex items-center justify-center text-white">
                {c.icon}
              </div>
              <div className="font-medium text-white">{c.title}</div>
              <span className="ml-auto text-white/40 group-hover:text-white transition">→</span>
            </div>
            <p className="text-sm text-white/65 mt-3 leading-relaxed">{c.desc}</p>
          </Link>
        ))}
      </section>

      <section className="glass rounded-xl p-6 animate-fadeUp">
        <div className="flex items-start gap-4 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-wider text-white/50">Embed snippet</div>
            <div className="font-medium text-white mt-1">Add the tracker to any page</div>
            <p className="text-sm text-white/60 mt-1 max-w-md">
              Drop this one-line tag into your HTML <code className="px-1 bg-white/10 rounded">&lt;head&gt;</code>. Events post to <code className="px-1 bg-white/10 rounded">/api/events</code>.
            </p>
          </div>
          <pre className="ml-auto text-xs sm:text-sm bg-black/40 border border-white/10 rounded-lg p-3 text-white/85 overflow-x-auto">
{`<script src="/tracker.js" async></script>`}
          </pre>
        </div>
      </section>
    </div>
  );
}
