"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { engine, useProfile } from "./profile";

// Loads engine data for the saved profile; sends visitors without a profile to onboarding.
export function useEngine<T>(op: "chart" | "transits" | "calendar") {
  const { profile, ready } = useProfile();
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const [fetchedAt, setFetchedAt] = useState(0);   // "now" for the page, set when data arrives
  useEffect(() => {
    if (!ready) return;
    if (!profile) { router.replace("/onboarding"); return; }
    engine<T>(op, profile)
      .then((d) => { setFetchedAt(Date.now()); setData(d); })
      .catch(() => setError(true));
  }, [ready, profile, op, router]);
  return { data, error, profile, fetchedAt };
}
