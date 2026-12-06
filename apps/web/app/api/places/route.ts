// Birth place search: Open-Meteo geocoding (free, returns the IANA time zone),
// with a small built-in list as a fallback when the service can't be reached.
import type { Place } from "@/lib/types";

const FALLBACK: Place[] = [
  { name: "Nilüfer, Bursa", country: "Türkiye", latitude: 40.2167, longitude: 28.9833, timezone: "Europe/Istanbul" },
  { name: "Bursa", country: "Türkiye", latitude: 40.1956, longitude: 29.06, timezone: "Europe/Istanbul" },
  { name: "Istanbul", country: "Türkiye", latitude: 41.0138, longitude: 28.9497, timezone: "Europe/Istanbul" },
  { name: "Ankara", country: "Türkiye", latitude: 39.9199, longitude: 32.8543, timezone: "Europe/Istanbul" },
  { name: "Izmir", country: "Türkiye", latitude: 38.4127, longitude: 27.1384, timezone: "Europe/Istanbul" },
  { name: "Munich", country: "Germany", latitude: 48.1374, longitude: 11.5755, timezone: "Europe/Berlin" },
  { name: "Berlin", country: "Germany", latitude: 52.5244, longitude: 13.4105, timezone: "Europe/Berlin" },
  { name: "London", country: "United Kingdom", latitude: 51.5085, longitude: -0.1257, timezone: "Europe/London" },
];

const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return Response.json([]);
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=${encodeURIComponent(q)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const places: Place[] = (data.results ?? []).map((r: Record<string, string | number>) => ({
      name: [r.name, r.admin1].filter(Boolean).join(", "),
      country: String(r.country ?? ""),
      latitude: Number(r.latitude),
      longitude: Number(r.longitude),
      timezone: String(r.timezone),
    }));
    if (places.length) return Response.json(places);
  } catch {
    // fall through to the built-in list
  }
  return Response.json(FALLBACK.filter((p) => fold(p.name).includes(fold(q))));
}
