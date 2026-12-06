"use client";
import Link from "next/link";
import { useProfile } from "@/lib/profile";
import { t } from "@/lib/i18n";

const SOURCES = ["Brihat Parashara Hora Shastra", "Phaladeepika", "Brihat Samhita", "Saravali", "Muhurta Chintamani", "Swiss Ephemeris"];
const EVENTS_EN = ["Retrograde stations", "Eclipses", "Amavasya", "Purnima", "Sade Sati", "Jupiter transits", "Dasha changes"];
const EVENTS_TR = ["Retro dönüşleri", "Tutulmalar", "Amavasya", "Purnima", "Sade Sati", "Jüpiter transitleri", "Daşa geçişleri"];

export default function Home() {
  const { profile, lang } = useProfile();
  const s = t(lang);
  const primary = profile ? { href: "/today", label: s.openMyDay } : { href: "/onboarding", label: s.start };

  return (
    <div className="-mt-8">
      {/* Hero */}
      <section className="relative overflow-hidden pb-24 pt-16 sm:pt-24">
        <div className="starfield pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <p className="ghost-word pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[22vw] sm:text-[200px]" aria-hidden>JYOTISH</p>
        <div className="relative grid items-center gap-14 md:grid-cols-[1.15fr_1fr]">
          <div className="rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink px-4 py-1.5 text-sm text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />{s.heroKicker}
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] sm:text-7xl">
              {s.heroLine1}<br /><span className="text-mist">{s.heroLine2}</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-mist">{s.heroSub}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={primary.href} className="btn-primary rounded-full px-7 py-3.5 font-medium">{primary.label}</Link>
              <a href="#how" className="rounded-full border border-line px-7 py-3.5 font-medium text-white/90 hover:border-white/40">{s.howItWorks}</a>
            </div>
          </div>

          {/* Product preview: stacked cards */}
          <div className="rise relative mx-auto w-full max-w-sm [animation-delay:150ms]">
            <div className="absolute -right-4 top-6 h-full w-full rotate-3 rounded-[32px] border border-line bg-panel" aria-hidden />
            <div className="relative rounded-[32px] border border-line bg-ink p-6 shadow-2xl shadow-violet/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-mist">{s.todayTitle}</span>
                <span className="rounded-full border border-accent/30 px-3 py-0.5 text-xs text-accent">{s.sampleTag}</span>
              </div>
              <p className="mt-5 font-display text-2xl font-semibold leading-snug">{s.sampleHead}</p>
              <p className="mt-3 text-sm leading-relaxed text-mist">{s.sampleBody}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-panel p-3"><p className="text-xs text-mist">Tara Bala</p><p className="mt-1 text-good">{s.favourable}</p></div>
                <div className="rounded-2xl bg-panel p-3"><p className="text-xs text-mist">Chandra Bala</p><p className="mt-1 text-warn">{s.mixed}</p></div>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-panel p-3 text-sm">
                <span className="text-xl text-accent">☾</span>
                <span className="flex-1">{lang === "tr" ? "Dolunay, 3 gün sonra" : "Full moon in 3 days"}</span>
                <span className="text-mist">🔔</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-24 border-t border-line py-24">
        <p className="text-sm uppercase tracking-[0.2em] text-mist">{s.howItWorks}</p>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {s.steps.map((x) => (
            <div key={x.n} className="rise">
              <p className="font-display text-5xl font-bold text-white/15">{x.n}</p>
              <h3 className="mt-4 font-display text-2xl font-semibold">{x.title}</h3>
              <p className="mt-3 leading-relaxed text-mist">{x.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-line py-24">
        <h2 className="max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">{s.featTitle}</h2>
        <div className="mt-14 space-y-4">
          {s.feats.map((f, i) => (
            <div key={f.title} className="rise grid gap-6 rounded-[28px] border border-line bg-ink p-8 md:grid-cols-[1fr_1.4fr] md:items-center">
              <div>
                <p className="text-sm text-accent">0{i + 1}</p>
                <h3 className="mt-2 font-display text-3xl font-semibold">{f.title}</h3>
              </div>
              <div>
                <p className="text-lg leading-relaxed text-mist">{f.body}</p>
                {i === 1 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(lang === "tr" ? EVENTS_TR : EVENTS_EN).map((e, j) => (
                      <span key={e} className={`rounded-full px-4 py-1.5 text-sm ${j === 0 ? "btn-primary" : "border border-line text-white/80"}`}>{e}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section className="border-t border-line py-24">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <h2 className="font-display text-4xl font-bold">{s.sourcesTitle}</h2>
            <p className="mt-4 max-w-md text-lg text-mist">{s.sourcesBody}</p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            {SOURCES.map((x) => <span key={x} className="rounded-full border border-line px-4 py-2 text-sm text-white/80">{x}</span>)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-[36px] border border-line bg-ink px-8 py-20 text-center">
        <div className="pointer-events-none absolute inset-x-0 -bottom-40 mx-auto h-80 w-[80%] rounded-full bg-violet/25 blur-3xl" aria-hidden />
        <h2 className="relative font-display text-4xl font-bold sm:text-5xl">{s.ctaTitle}</h2>
        <p className="relative mt-4 text-lg text-mist">{s.ctaBody}</p>
        <Link href={primary.href} className="btn-primary relative mt-9 inline-block rounded-full px-8 py-3.5 font-medium">{primary.label}</Link>
      </section>

      <footer className="mt-16 flex flex-wrap justify-between gap-4 text-sm text-mist">
        <span>{s.appName}</span>
        <span>{s.howWe}</span>
      </footer>
    </div>
  );
}
