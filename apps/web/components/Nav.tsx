"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProfile } from "@/lib/profile";
import { t } from "@/lib/i18n";

export default function Nav() {
  const { lang, setLang, profile } = useProfile();
  const s = t(lang);
  const path = usePathname();
  const links = [
    { href: "/today", label: s.navToday },
    { href: "/calendar", label: s.navCalendar },
    { href: "/chart", label: s.navChart },
    { href: "/onboarding", label: s.navProfile },
  ];
  return (
    <header className="border-b border-line/60 bg-night/60 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-6 px-5 py-4">
        <Link href="/" className="font-serif text-xl text-gold">✦ {s.appName}</Link>
        {profile && (
          <nav className="hidden gap-1 sm:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href}
                className={`rounded-full px-3 py-1.5 text-sm ${path === l.href ? "bg-panel text-gold-soft" : "text-mist hover:text-white"}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="ml-auto flex overflow-hidden rounded-full border border-line text-xs">
          {(["en", "tr"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)}
              className={`px-3 py-1.5 uppercase ${lang === l ? "bg-gold text-night" : "text-mist hover:text-white"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
