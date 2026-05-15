import Script from "next/script";

export const metadata = { title: "Demo — CausalFunnel Analytics" };

export default function DemoPage() {
  return (
    <div className="space-y-8">
      <Script src="/tracker.js" strategy="afterInteractive" />

      <section className="relative">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70 animate-fadeUp">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulseDot" />
          Tracker active on this page
        </div>
        <h1 className="mt-3 text-3xl font-semibold text-white tracking-tight animate-fadeUp" style={{ animationDelay: "60ms" }}>
          Generate <span className="gradient-text">test traffic</span>
        </h1>
        <p className="mt-2 text-white/65 max-w-2xl animate-fadeUp" style={{ animationDelay: "120ms" }}>
          Click around — every page view and click is captured and sent to <code className="px-1 bg-white/10 rounded">/api/events</code>.
          Then jump to <a href="/dashboard">Sessions</a> or <a href="/dashboard/heatmap">Heatmap</a> to see the data.
        </p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass rounded-xl p-5 animate-fadeUp">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-white">Buttons</h2>
            <span className="text-xs text-white/50">click events</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-accent to-accent2 text-white text-sm font-medium shadow-glow hover:brightness-110 transition">Primary</button>
            <button className="px-3.5 py-2 rounded-lg bg-white/10 text-white text-sm hover:bg-white/15 transition">Secondary</button>
            <button className="px-3.5 py-2 rounded-lg bg-emerald-500/90 hover:bg-emerald-400 text-white text-sm transition">Buy now</button>
            <button className="px-3.5 py-2 rounded-lg bg-rose-500/90 hover:bg-rose-400 text-white text-sm transition">Cancel</button>
            <button className="px-3.5 py-2 rounded-lg bg-amber-500/90 hover:bg-amber-400 text-white text-sm transition">Add to cart</button>
          </div>
        </div>

        <div className="glass rounded-xl p-5 animate-fadeUp" style={{ animationDelay: "60ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-white">Links</h2>
            <span className="text-xs text-white/50">in-page anchors</span>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm">
            <li><a href="#features" className="hover:underline">→ Features</a></li>
            <li><a href="#pricing" className="hover:underline">→ Pricing</a></li>
            <li><a href="#contact" className="hover:underline">→ Contact</a></li>
          </ul>
        </div>

        <div id="features" className="glass rounded-xl p-5 sm:col-span-2 animate-fadeUp" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-white">Product grid</h2>
            <span className="text-xs text-white/50">click any tile</span>
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["Shoes", "Bag", "Shirt", "Hat", "Watch", "Cap", "Belt", "Socks"].map((p, i) => (
              <button
                key={p}
                className="group p-4 rounded-lg bg-white/5 border border-white/10 text-left hover:border-accent/40 hover:bg-white/10 transition relative overflow-hidden"
              >
                <div className="absolute -inset-px rounded-lg bg-gradient-to-br from-accent/0 via-accent/0 to-accent2/30 opacity-0 group-hover:opacity-100 transition" />
                <div className="relative">
                  <div className="h-10 w-10 rounded-md bg-gradient-to-br from-accent/40 to-accent2/40 mb-3 flex items-center justify-center text-white text-sm font-medium">{p[0]}</div>
                  <div className="font-medium text-white">{p}</div>
                  <div className="text-xs text-white/50 mt-0.5">${(i + 1) * 19}.00</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div id="pricing" className="glass rounded-xl p-5 sm:col-span-2 animate-fadeUp" style={{ animationDelay: "180ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-white">Pricing tiers</h2>
            <span className="text-xs text-white/50">click a plan</span>
          </div>
          <div className="mt-4 grid sm:grid-cols-3 gap-3">
            {[
              { name: "Free", price: "$0", note: "for personal use" },
              { name: "Pro", price: "$19", note: "for small teams" },
              { name: "Team", price: "$49", note: "for growing teams" },
            ].map((t) => (
              <button
                key={t.name}
                className="p-5 rounded-lg bg-white/5 border border-white/10 text-left hover:border-accent/50 hover:bg-white/10 transition"
              >
                <div className="font-medium text-white">{t.name}</div>
                <div className="mt-1 text-2xl font-semibold text-white">
                  {t.price}<span className="text-sm text-white/50 font-normal">/mo</span>
                </div>
                <div className="text-xs text-white/55 mt-1">{t.note}</div>
              </button>
            ))}
          </div>
        </div>

        <div id="contact" className="glass rounded-xl p-5 sm:col-span-2 animate-fadeUp" style={{ animationDelay: "240ms" }}>
          <h2 className="font-medium text-white">Contact</h2>
          <p className="text-sm text-white/60 mt-1">Form interactions are <em>not</em> tracked — only clicks and page views are.</p>
        </div>
      </section>
    </div>
  );
}
