"use client";
// Claude-written readings. The engine calculates; /api/reading turns the facts into plain language.
import { useEffect, useState } from "react";
import { useProfile } from "@/lib/profile";
import { t } from "@/lib/i18n";
import type { DailyReading, EventReading } from "@/lib/reading-schema";
import type { AstroEvent, Profile } from "@/lib/types";
import { Card, Loading, Pill } from "./Card";

type Result<T> = { reading?: T & { demo?: boolean }; error?: string };

function useReading<T>(kind: "daily" | "event", event?: AstroEvent) {
  const { profile, lang } = useProfile();
  const [result, setResult] = useState<Result<T> & { key?: string }>({});
  const key = JSON.stringify([kind, lang, event?.kind, event?.time_utc, profile?.birthDate]);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    fetch("/api/reading", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        birth: birthOf(profile), name: profile.name, focus: profile.focus, lang, kind,
        event,
      }),
    })
      .then(async (r) => {
        const j = await r.json();
        if (live) setResult(r.ok ? { reading: j, key } : { error: j.error ?? "error", key });
      })
      .catch(() => live && setResult({ error: "error", key }));
    return () => { live = false; };
  }, [profile, lang, kind, event, key]);
  return result.key === key ? result : {};   // ignore a result from another language or event
}

const birthOf = (p: Profile) => ({
  local_time: `${p.birthDate}T${p.birthTime}`, tz: p.place.timezone, latitude: p.place.latitude, longitude: p.place.longitude,
});

function Problem({ error }: { error: string }) {
  const s = t(useProfile().lang);
  return <p className="rounded-xl border border-dashed border-line p-3 text-sm text-mist">{error === "no_api_key" ? s.readingNoKey : s.readingError}</p>;
}

function Lists({ good, care }: { good: string[]; care: string[] }) {
  const s = t(useProfile().lang);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="mb-2"><Pill tone="good">{s.goodFor}</Pill></p>
        <ul className="list-disc space-y-1 pl-5 text-sm">{good.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <div>
        <p className="mb-2"><Pill tone="warn">{s.takeCare}</Pill></p>
        <ul className="list-disc space-y-1 pl-5 text-sm">{care.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </div>
  );
}

const Sample = ({ show }: { show?: boolean }) => {
  const s = t(useProfile().lang);
  return show ? <p className="text-xs italic text-mist">{s.sampleNote}</p> : null;
};

export function DailyReadingCard() {
  const { lang } = useProfile();
  const s = t(lang);
  const { reading: r, error } = useReading<DailyReading>("daily");
  const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short" });
  return (
    <Card title={s.readingTitle}>
      {error ? <Problem error={error} /> : !r ? <Loading text={s.readingLoading} /> : (
        <div className="space-y-5">
          <Sample show={r.demo} />
          <div>
            <p className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{r.headline}</p>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/80">{r.summary}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {r.sections.map((x) => (
              <div key={x.title} className="rounded-xl border border-line bg-panel p-4">
                <p className="mb-1 font-display text-lg text-white">{x.title}</p>
                <p className="text-sm leading-relaxed">{x.body}</p>
              </div>
            ))}
          </div>
          <Lists good={r.good_for} care={r.take_care} />
          {r.key_dates.length > 0 && (
            <div>
              <p className="mb-2 font-display text-lg text-white">{s.keyDates}</p>
              <ul className="space-y-2">
                {r.key_dates.map((d) => (
                  <li key={d.date + d.title} className="flex gap-4 text-sm">
                    <span className="w-16 shrink-0 text-accent">{fmt(d.date)}</span>
                    <span><span className="font-medium">{d.title}.</span> <span className="text-mist">{d.meaning}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {r.terms.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-accent">{s.terms}</summary>
              <dl className="mt-2 space-y-1">
                {r.terms.map((x) => <div key={x.term}><dt className="inline font-medium">{x.term}: </dt><dd className="inline text-mist">{x.meaning}</dd></div>)}
              </dl>
            </details>
          )}
        </div>
      )}
    </Card>
  );
}

function EventBody({ event }: { event: AstroEvent }) {
  const s = t(useProfile().lang);
  const { reading: r, error } = useReading<EventReading>("event", event);
  if (error) return <Problem error={error} />;
  if (!r) return <p className="animate-pulse text-sm text-mist">{s.readingLoading}</p>;
  return (
    <div className="space-y-3 rounded-xl border border-line bg-panel p-4 text-sm">
      <Sample show={r.demo} />
      <p className="font-display text-lg text-white">{r.title}</p>
      <p className="leading-relaxed">{r.what_happens}</p>
      <p className="leading-relaxed">{r.what_it_means_for_you}</p>
      <Lists good={r.good_for} care={r.take_care} />
    </div>
  );
}

// "What does this mean for me?" under an event; only asks Claude when opened.
export function ExplainEvent({ event }: { event: AstroEvent }) {
  const s = t(useProfile().lang);
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button onClick={() => setOpen(!open)} className="text-xs text-accent hover:underline">{open ? s.hideExplain : s.explain}</button>
      {open && <div className="mt-2"><EventBody event={event} /></div>}
    </div>
  );
}
