// Display names for engine keys, in English and Turkish (from rulebook/glossary.yaml).
export type Lang = "en" | "tr";

export const SIGNS: Record<Lang, string[]> = {
  en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
  tr: ["Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık"],
};

export const PLANETS: Record<string, { en: string; tr: string; abbr: string; glyph: string }> = {
  sun: { en: "Sun", tr: "Güneş", abbr: "Su", glyph: "☉" },
  moon: { en: "Moon", tr: "Ay", abbr: "Mo", glyph: "☽" },
  mars: { en: "Mars", tr: "Mars", abbr: "Ma", glyph: "♂" },
  mercury: { en: "Mercury", tr: "Merkür", abbr: "Me", glyph: "☿" },
  jupiter: { en: "Jupiter", tr: "Jüpiter", abbr: "Ju", glyph: "♃" },
  venus: { en: "Venus", tr: "Venüs", abbr: "Ve", glyph: "♀" },
  saturn: { en: "Saturn", tr: "Satürn", abbr: "Sa", glyph: "♄" },
  rahu: { en: "Rahu", tr: "Rahu", abbr: "Ra", glyph: "☊" },
  ketu: { en: "Ketu", tr: "Ketu", abbr: "Ke", glyph: "☋" },
};

export const sign = (n: number, lang: Lang) => SIGNS[lang][n - 1];
export const planet = (key: string | null, lang: Lang) => (key ? PLANETS[key]?.[lang] ?? key : "");

export function ordinal(n: number, lang: Lang) {
  if (lang === "tr") return `${n}.`;
  const s = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  return `${n}${s}`;
}

export function deg(x: number) {
  const d = Math.floor(x);
  const m = Math.floor((x - d) * 60);
  return `${d}°${String(m).padStart(2, "0")}′`;
}
