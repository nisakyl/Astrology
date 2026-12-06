import { ordinal, planet, sign, type Lang } from "./astro";
import type { AstroEvent } from "./types";

// One-line, factual descriptions of engine events. Interpretation comes from Claude in step 4.
export function eventTitle(e: AstroEvent, lang: Lang): string {
  const p = planet(e.planet, lang);
  const s = sign(e.sign, lang);
  const en: Record<string, string> = {
    retrograde_station: `${p} stations retrograde in ${s}`,
    direct_station: `${p} stations direct in ${s}`,
    slow_planet_ingress: `${p} enters ${s}`,
    fast_planet_ingress: `${p} enters ${s}`,
    amavasya: `New moon (Amavasya) in ${s}`,
    purnima: `Full moon (Purnima) in ${s}`,
    solar_eclipse: `${cap(detailEn(e.detail))} solar eclipse in ${s}`,
    lunar_eclipse: `${cap(detailEn(e.detail))} lunar eclipse in ${s}`,
  };
  const tr: Record<string, string> = {
    retrograde_station: `${p} ${s} burcunda retro hareketine başlıyor`,
    direct_station: `${p} ${s} burcunda düz harekete geçiyor`,
    slow_planet_ingress: `${p} ${s} burcuna giriyor`,
    fast_planet_ingress: `${p} ${s} burcuna giriyor`,
    amavasya: `${s} burcunda yeni ay (Amavasya)`,
    purnima: `${s} burcunda dolunay (Purnima)`,
    solar_eclipse: `${s} burcunda ${detailTr(e.detail)} Güneş tutulması`,
    lunar_eclipse: `${s} burcunda ${detailTr(e.detail)} Ay tutulması`,
  };
  return (lang === "en" ? en : tr)[e.kind] ?? e.kind;
}

export function eventWhere(e: AstroEvent, lang: Lang): string {
  return lang === "en"
    ? `${ordinal(e.house_from_moon, lang)} house from your Moon · ${ordinal(e.house_from_lagna, lang)} from your Lagna`
    : `Ay'ından ${ordinal(e.house_from_moon, lang)} ev · Lagna'ndan ${ordinal(e.house_from_lagna, lang)} ev`;
}

export function eventFlags(e: AstroEvent, lang: Lang): string[] {
  const labels: Record<string, [string, string]> = {
    on_birth_nakshatra: ["On your birth nakshatra", "Doğum nakshatranda"],
    nineteenth_nakshatra: ["19th nakshatra from your Moon", "Ay'ından 19. nakshatra"],
    in_moon_or_lagna_sign: ["In your Moon or Lagna sign", "Ay veya Lagna burcunda"],
    dasha_lord: ["Your current dasha lord", "Şu anki dasha yöneticin"],
    saturn_station_on_natal_moon: ["Saturn stations on your natal Moon", "Satürn natal Ay'ında duruyor"],
  };
  const out = e.flags.map((f) => labels[f]?.[lang === "en" ? 0 : 1] ?? f);
  for (const c of e.contacts) {
    const name = c === "lagna" ? "Lagna" : planet(c, lang);
    out.push(lang === "en" ? `Touches your natal ${name}` : `Natal ${name} ile temas`);
  }
  return out;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const detailEn = (d: string) => d || "";
const detailTr = (d: string) =>
  ({ total: "tam", partial: "parçalı", annular: "halkalı", hybrid: "hibrit", penumbral: "yarı gölgeli" })[d] ?? d;
