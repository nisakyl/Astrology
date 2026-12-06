import { PLANETS, sign, type Lang } from "@/lib/astro";
import type { Chart } from "@/lib/types";

// South Indian chart: signs are fixed in the outer ring, Pisces at top left, clockwise.
const CELLS: [number, number, number][] = [
  [12, 0, 0], [1, 1, 0], [2, 2, 0], [3, 3, 0],
  [4, 3, 1], [5, 3, 2], [6, 3, 3], [7, 2, 3],
  [8, 1, 3], [9, 0, 3], [10, 0, 2], [11, 0, 1],
];

export default function SouthIndianChart({ chart, lang }: { chart: Chart; lang: Lang }) {
  const size = 100;
  const bySign: Record<number, string[]> = {};
  for (const p of Object.values(chart.placements)) {
    (bySign[p.sign] ??= []).push(`${PLANETS[p.planet].abbr}${p.retrograde ? "ᴿ" : ""}`);
  }
  return (
    <svg viewBox={`0 0 ${size * 4} ${size * 4}`} className="w-full max-w-md" role="img" aria-label="South Indian birth chart">
      {CELLS.map(([s, x, y]) => {
        const isLagna = s === chart.lagna_sign;
        return (
          <g key={s}>
            <rect x={x * size} y={y * size} width={size} height={size}
              fill={isLagna ? "#241a52" : "#0c0c0e"} stroke="#2c2c31" strokeWidth={1.5} />
            <text x={x * size + 6} y={y * size + 14} fontSize={10} fill="#8e8e96">{sign(s, lang)}</text>
            {isLagna && (
              <text x={x * size + size - 6} y={y * size + size - 8} textAnchor="end" fontSize={11} fill="#b9a6ff">Lagna</text>
            )}
            {(bySign[s] ?? []).map((label, i) => (
              <text key={label} x={x * size + 10 + (i % 2) * 44} y={y * size + 40 + Math.floor(i / 2) * 20}
                fontSize={15} fill={label.startsWith("Mo") ? "#ddd3ff" : "#f4f4f5"} fontFamily="var(--font-inter-tight), sans-serif">
                {label}
              </text>
            ))}
          </g>
        );
      })}
      <text x={200} y={190} textAnchor="middle" fontSize={22} fill="#b9a6ff" fontFamily="var(--font-inter-tight), sans-serif">Rasi</text>
      <text x={200} y={214} textAnchor="middle" fontSize={11} fill="#8e8e96">Lahiri · Whole Sign</text>
    </svg>
  );
}
