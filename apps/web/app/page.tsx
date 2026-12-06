"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/profile";
import { t } from "@/lib/i18n";

export default function Home() {
  const { profile, ready, lang } = useProfile();
  const router = useRouter();
  const s = t(lang);
  useEffect(() => {
    if (ready && profile) router.replace("/today");
  }, [ready, profile, router]);

  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="mb-4 text-sm uppercase tracking-[0.3em] text-gold">{s.tagline}</p>
      <h1 className="max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">{s.heroTitle}</h1>
      <p className="mt-6 max-w-xl text-lg text-mist">{s.heroBody}</p>
      <Link href="/onboarding" className="mt-10 rounded-full bg-gold px-8 py-3 font-medium text-night hover:bg-gold-soft">
        {s.start}
      </Link>
      <p className="mt-16 max-w-lg text-xs text-mist/80">{s.howWe}</p>
    </div>
  );
}
