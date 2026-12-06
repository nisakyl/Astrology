"use client";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { Lang } from "./astro";
import type { Profile } from "./types";

// First version keeps the profile in the browser. Accounts (Supabase) replace this before going public.
type Ctx = { profile: Profile | null; ready: boolean; save: (p: Profile) => void; lang: Lang; setLang: (l: Lang) => void };
const ProfileContext = createContext<Ctx | null>(null);
const KEY = "jyotish.profile";
const LANG_KEY = "jyotish.lang";
const EVENT = "jyotish-storage";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}
const write = (key: string, value: string) => {
  localStorage.setItem(key, value);
  window.dispatchEvent(new Event(EVENT));
};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY), () => null);
  const storedLang = useSyncExternalStore(subscribe, () => localStorage.getItem(LANG_KEY), () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const profile = useMemo(() => (raw ? (JSON.parse(raw) as Profile) : null), [raw]);
  const lang = ((storedLang as Lang) || profile?.lang || "en") as Lang;

  const value: Ctx = {
    profile, ready, lang,
    save: (p) => { write(KEY, JSON.stringify(p)); write(LANG_KEY, p.lang); },
    setLang: (l) => write(LANG_KEY, l),
  };
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile outside ProfileProvider");
  return ctx;
}

export async function engine<T>(op: "chart" | "transits" | "calendar", profile: Profile): Promise<T> {
  const res = await fetch(`/api/engine/${op}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      local_time: `${profile.birthDate}T${profile.birthTime}`,
      tz: profile.place.timezone,
      latitude: profile.place.latitude,
      longitude: profile.place.longitude,
    }),
  });
  if (!res.ok) throw new Error(`engine ${op} failed: ${res.status}`);
  return res.json();
}
