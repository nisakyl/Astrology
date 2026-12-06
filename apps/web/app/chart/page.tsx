"use client";
import { useProfile } from "@/lib/profile";
import { useEngine } from "@/lib/useEngine";
import { t } from "@/lib/i18n";
import { deg, planet, PLANETS, sign } from "@/lib/astro";
import type { Chart } from "@/lib/types";
import { Card, Loading, Pill } from "@/components/Card";
import SouthIndianChart from "@/components/SouthIndianChart";

const ORDER = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];

export default function ChartPage() {
  const { lang } = useProfile();
  const s = t(lang);
  const { data, error, fetchedAt: nowMs } = useEngine<Chart>("chart");
  if (error) return <p className="py-16 text-center text-warn">{s.engineDown}</p>;
  if (!data) return <Loading text={s.saving} />;
  const now = new Date(nowMs);
  const dignity = (d: string | null) => (d === "exalted" ? s.exalted : d === "debilitated" ? s.debilitated : d === "own" ? s.own : null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{s.chartTitle}</h1>
        <p className="mt-1 text-mist">{s.chartBody}</p>
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Card>
          <SouthIndianChart chart={data} lang={lang} />
          <p className="mt-3 text-sm text-mist">
            {s.lagna}: <span className="text-white">{sign(data.lagna_sign, lang)} {deg(data.lagna_longitude % 30)}</span> · Ayanamsa {deg(data.ayanamsa)}
          </p>
        </Card>
        <Card>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-mist">
              <tr><th className="pb-2">{s.planetCol}</th><th>{s.signCol}</th><th>{s.nakCol}</th><th className="text-right">{s.houseCol}</th></tr>
            </thead>
            <tbody>
              {ORDER.map((k) => {
                const p = data.placements[k];
                return (
                  <tr key={k} className="border-t border-line/40">
                    <td className="py-2"><span className="mr-2 text-accent">{PLANETS[k].glyph}</span>{planet(k, lang)}
                      {p.retrograde && <span className="ml-1 text-warn">ᴿ</span>}</td>
                    <td>{sign(p.sign, lang)} <span className="text-mist">{deg(p.degree_in_sign)}</span>
                      {dignity(p.dignity) && <span className="ml-1"><Pill tone="good">{dignity(p.dignity)}</Pill></span>}</td>
                    <td>{p.nakshatra_name} <span className="text-mist">{p.pada}</span></td>
                    <td className="text-right">{p.house}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data.warnings.map((w) => <p key={w} className="mt-4 rounded-xl border border-warn/30 bg-warn/10 p-3 text-xs text-warn">{w}</p>)}
        </Card>
      </div>
      <Card title={s.dashas}>
        <div className="flex flex-wrap gap-2">
          {data.dashas.map((d) => {
            const active = new Date(d.start) <= now && now < new Date(d.end);
            return (
              <div key={d.start} className={`rounded-xl border px-3 py-2 text-sm ${active ? "border-accent bg-accent/10" : "border-line"}`}>
                <p className={active ? "text-accent" : ""}>{planet(d.lord, lang)}</p>
                <p className="text-xs text-mist">{new Date(d.start).getFullYear()}–{new Date(d.end).getFullYear()}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
