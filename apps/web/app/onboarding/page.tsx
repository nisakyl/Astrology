"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/profile";
import { t } from "@/lib/i18n";
import type { Place, Profile } from "@/lib/types";
import { Card } from "@/components/Card";

const input = "w-full rounded-xl border border-line bg-panel px-4 py-2.5 text-white outline-none focus:border-accent";

export default function Onboarding() {
  const { profile, ready } = useProfile();
  if (!ready) return null;
  return <OnboardingForm key={profile ? "edit" : "new"} initial={profile} />;
}

function OnboardingForm({ initial }: { initial: Profile | null }) {
  const { save, lang } = useProfile();
  const s = t(lang);
  const router = useRouter();
  const [form, setForm] = useState<Profile>(initial ?? {
    name: "", birthDate: "", birthTime: "", lang, focus: [],
    place: { name: "", country: "", latitude: 0, longitude: 0, timezone: "" },
  });
  const [query, setQuery] = useState(initial?.place.name ?? "");
  const [found, setFound] = useState<{ q: string; list: Place[] } | null>(null);
  const searching = query.length >= 2 && query !== form.place.name;
  const results = searching && found?.q === query ? found.list : null;

  useEffect(() => {
    if (!searching) return;
    const id = setTimeout(async () => {
      const res = await fetch(`/api/places?q=${encodeURIComponent(query)}`);
      setFound({ q: query, list: await res.json() });
    }, 250);
    return () => clearTimeout(id);
  }, [query, searching]);

  const valid = form.name && form.birthDate && form.birthTime && form.place.timezone;
  const toggleFocus = (k: string) =>
    setForm({ ...form, focus: form.focus.includes(k) ? form.focus.filter((f) => f !== k) : [...form.focus, k] });

  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">{s.onbTitle}</h1>
      <p className="mt-2 text-mist">{s.onbBody}</p>
      <Card className="mt-6 space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm text-mist">{s.name}</span>
          <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1.5 block text-sm text-mist">{s.birthDate}</span>
            <input type="date" className={input} value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-mist">{s.birthTime}</span>
            <input type="time" className={input} value={form.birthTime} onChange={(e) => setForm({ ...form, birthTime: e.target.value })} />
          </label>
        </div>
        <label className="relative block">
          <span className="mb-1.5 block text-sm text-mist">{s.birthPlace}</span>
          <input className={input} placeholder={s.placeSearch} value={query} onChange={(e) => setQuery(e.target.value)} />
          {results && (
            <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-line bg-panel">
              {results.length === 0 && <li className="px-4 py-2 text-sm text-mist">{s.notFound}</li>}
              {results.map((p) => (
                <li key={`${p.name}${p.latitude}`}>
                  <button type="button" className="w-full px-4 py-2 text-left text-sm hover:bg-line"
                    onClick={() => { setForm({ ...form, place: p }); setQuery(p.name); }}>
                    {p.name}, {p.country} <span className="text-mist">· {p.timezone}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </label>
        <div>
          <span className="mb-2 block text-sm text-mist">{s.focus}</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(s.focusOptions).map(([k, label]) => (
              <button key={k} type="button" onClick={() => toggleFocus(k)}
                className={`rounded-full border px-3 py-1.5 text-sm ${form.focus.includes(k) ? "border-accent bg-accent/15 text-accent" : "border-line text-mist"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-2 block text-sm text-mist">{s.language}</span>
          <div className="flex gap-2">
            {(["en", "tr"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setForm({ ...form, lang: l })}
                className={`rounded-full border px-4 py-1.5 text-sm ${form.lang === l ? "border-accent bg-accent/15 text-accent" : "border-line text-mist"}`}>
                {l === "en" ? "English" : "Türkçe"}
              </button>
            ))}
          </div>
        </div>
        <button disabled={!valid} onClick={() => { save(form); router.push("/today"); }}
          className="w-full btn-primary rounded-full py-3 font-medium disabled:opacity-40">
          {s.save}
        </button>
      </Card>
    </div>
  );
}
