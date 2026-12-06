"use client";
import { useState } from "react";
import { useProfile } from "@/lib/profile";
import { useEngine } from "@/lib/useEngine";
import { t } from "@/lib/i18n";
import { ExplainEvent } from "@/components/Reading";
import { eventFlags, eventTitle, eventWhere } from "@/lib/events";
import type { AstroEvent } from "@/lib/types";
import { Card, Loading, Pill } from "@/components/Card";

const ICON: Record<string, string> = {
  retrograde_station: "℞", direct_station: "↻", slow_planet_ingress: "→", fast_planet_ingress: "→",
  amavasya: "●", purnima: "○", solar_eclipse: "☀", lunar_eclipse: "☾",
};

export default function Calendar() {
  const { lang } = useProfile();
  const s = t(lang);
  const { data, error, profile } = useEngine<AstroEvent[]>("calendar");
  const [all, setAll] = useState(false);
  if (error) return <p className="py-16 text-center text-warn">{s.engineDown}</p>;
  if (!data || !profile) return <Loading text={s.saving} />;

  const locale = lang === "tr" ? "tr-TR" : "en-GB";
  const tz = profile.place.timezone;
  const shown = data.filter((e) => all || e.score !== "low");
  const months = new Map<string, AstroEvent[]>();
  for (const e of shown) {
    const key = new Date(e.time_utc).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: tz });
    months.set(key, [...(months.get(key) ?? []), e]);
  }
  const scoreTone = { high: "warn", medium: "accent", low: "neutral" } as const;
  const scoreLabel = { high: s.scoreHigh, medium: s.scoreMedium, low: s.scoreLow };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold sm:text-5xl">{s.calTitle}</h1>
          <p className="mt-1 text-mist">{s.calBody}</p>
        </div>
        <button onClick={() => setAll(!all)} className="rounded-full border border-line px-4 py-1.5 text-sm text-mist hover:text-white">
          {all ? s.showImportant : s.showAll}
        </button>
      </div>
      {[...months.entries()].map(([month, evs]) => (
        <Card key={month} title={month}>
          <ul className="divide-y divide-line/40">
            {evs.map((e) => (
              <li key={e.kind + e.time_utc} className="flex gap-4 py-3">
                <span className="w-8 text-center text-2xl text-accent">{ICON[e.kind]}</span>
                <div className="w-24 shrink-0 text-sm">
                  <p>{new Date(e.time_utc).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: tz })}</p>
                  <p className="text-mist">{new Date(e.time_utc).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", timeZone: tz })}</p>
                </div>
                <div className="flex-1">
                  <p>{eventTitle(e, lang)}</p>
                  <p className="text-xs text-mist">{eventWhere(e, lang)}</p>
                  <div className="mt-1 flex flex-wrap gap-1">{eventFlags(e, lang).map((f) => <Pill key={f} tone="accent">{f}</Pill>)}</div>
                  <ExplainEvent event={e} />
                </div>
                <div className="text-right">
                  <Pill tone={scoreTone[e.score]}>{scoreLabel[e.score]}</Pill>
                  {e.reminders_utc.length > 0 && (
                    <p className="mt-1 text-xs text-mist">🔔 {e.reminders_utc.length}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
