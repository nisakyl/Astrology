"use client";
import Link from "next/link";
import { useProfile } from "@/lib/profile";
import { useEngine } from "@/lib/useEngine";
import { t } from "@/lib/i18n";
import { ordinal, planet, PLANETS, sign } from "@/lib/astro";
import { eventFlags, eventTitle, eventWhere } from "@/lib/events";
import type { AstroEvent, Chart, TransitReport } from "@/lib/types";
import { Card, Loading, Pill } from "@/components/Card";
import { DailyReadingCard, ExplainEvent } from "@/components/Reading";

const ORDER = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];

export default function Today() {
  const { lang } = useProfile();
  const s = t(lang);
  const tr = useEngine<TransitReport>("transits");
  const ch = useEngine<Chart>("chart");
  const cal = useEngine<AstroEvent[]>("calendar");
  if (tr.error || ch.error) return <p className="py-16 text-center text-warn">{s.engineDown}</p>;
  if (!tr.data || !ch.data) return <Loading text={s.saving} />;

  const r = tr.data;
  const nowMs = tr.fetchedAt;
  const now = new Date(nowMs);
  const dateFmt = new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const maha = ch.data.dashas.find((d) => new Date(d.start) <= now && now < new Date(d.end));
  const taraTone = r.daily.tara_quality === "favourable" ? "good" : r.daily.tara_quality === "mixed" ? "neutral" : "warn";
  const cbTone = r.daily.chandra_bala === "favourable" ? "good" : r.daily.chandra_bala === "middling" ? "neutral" : "warn";
  const label = (q: string) => (s as Record<string, unknown>)[q] as string ?? q;
  const soon = (cal.data ?? []).filter((e) => e.score !== "low" && new Date(e.time_utc) < new Date(nowMs + 45 * 864e5)).slice(0, 5);
  const periodName = (p: string) => ({ sade_sati: s.sadeSati, ashtama_shani: s.ashtama, kantaka_shani: s.kantaka })[p] ?? p;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-mist">{dateFmt.format(now)}</p>
        <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">{s.todayTitle}{tr.profile?.name ? `, ${tr.profile.name}` : ""}</h1>
      </div>

      <DailyReadingCard />

      <div className="grid gap-6 md:grid-cols-3">
        <Card title={s.dayQuality} className="md:col-span-2">
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-mist">{s.taraLabel}</p>
              <p className="mt-1 font-display text-2xl">{r.daily.tara}</p>
              <Pill tone={taraTone}>{label(r.daily.tara_quality)}</Pill>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-mist">{s.chandraLabel}</p>
              <p className="mt-1 font-display text-2xl">
                {lang === "en" ? `Moon in your ${ordinal(r.daily.moon_house_from_moon, lang)}` : `Ay ${ordinal(r.daily.moon_house_from_moon, lang)} evinde`}
              </p>
              <Pill tone={cbTone}>{label(r.daily.chandra_bala)}</Pill>
            </div>
          </div>
          {r.daily.chandrashtama && <p className="mt-4 text-warn">{s.chandrashtama}</p>}
        </Card>

        <Card title={s.activePeriods}>
          {maha && (
            <p className="mb-3">
              <span className="font-display text-xl text-accent">{planet(maha.lord, lang)}</span> {s.mahadasha}
              <span className="block text-sm text-mist">{s.until} {new Date(maha.end).getFullYear()}</span>
            </p>
          )}
          {r.periods.map((p) => (
            <p key={p.period} className="mb-2"><Pill tone="accent">{periodName(p.period)}{p.phase ? ` · ${p.phase}` : ""}</Pill></p>
          ))}
          {r.double_transit_houses.length > 0 && (
            <p className="mt-3 text-sm text-mist">
              {s.doubleTransit}: {r.double_transit_houses.map((h) => ordinal(h, lang)).join(", ")}
            </p>
          )}
        </Card>
      </div>

      <Card title={s.skyNow}>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {ORDER.map((k) => {
            const x = r.transits[k];
            return (
              <div key={k} className="flex items-center gap-3 border-b border-line/40 pb-3">
                <span className="w-7 text-center text-xl text-accent">{PLANETS[k].glyph}</span>
                <div className="flex-1">
                  <p>
                    {planet(k, lang)} <span className="text-mist">· {sign(x.sign, lang)}{x.retrograde ? ` · ${s.retro}` : ""}</span>
                  </p>
                  <p className="text-xs text-mist">
                    {ordinal(x.house_from_moon, lang)} {s.fromMoon} · {ordinal(x.house_from_lagna, lang)} {s.fromLagna}
                    {x.obstructed_by.length > 0 && ` · ${s.blocked} ${x.obstructed_by.map((b) => planet(b, lang)).join(", ")}`}
                  </p>
                </div>
                <Pill tone={x.obstructed_by.length ? "neutral" : x.favourable ? "good" : "warn"}>{x.favourable ? s.good : s.hard}</Pill>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title={s.upcoming}>
        <ul className="space-y-3">
          {soon.map((e) => (
            <li key={e.kind + e.time_utc} className="flex gap-4">
              <span className="w-20 shrink-0 text-sm text-accent">
                {new Date(e.time_utc).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short" })}
              </span>
              <div>
                <p>{eventTitle(e, lang)}</p>
                <p className="text-xs text-mist">{eventWhere(e, lang)}</p>
                <div className="mt-1 flex flex-wrap gap-1">{eventFlags(e, lang).map((f) => <Pill key={f} tone="accent">{f}</Pill>)}</div>
                <ExplainEvent event={e} />
              </div>
            </li>
          ))}
        </ul>
        <Link href="/calendar" className="mt-4 inline-block text-sm text-accent hover:underline">{s.seeCalendar} →</Link>
      </Card>
    </div>
  );
}
