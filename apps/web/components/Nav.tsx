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
    <header className="sticky top-0 z-30 bg-night/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-6 w-6 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ddd3ff,#6c4bff_55%,#1a1140)]" aria-hidden />
          <span className="font-display text-lg font-semibold">{s.appName}</span>
        </Link>
        {profile && (
          <nav className="mx-auto hidden items-center gap-1 rounded-full border border-line bg-ink p-1 sm:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href}
                className={`rounded-full px-4 py-1.5 text-sm transition ${path === l.href ? "btn-primary" : "text-mist hover:text-white"}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        )}
        <div className={`${profile ? "" : "ml-auto"} flex rounded-full border border-line bg-ink p-1 text-xs`}>
          {(["en", "tr"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)}
              className={`rounded-full px-3 py-1 uppercase transition ${lang === l ? "bg-white text-black" : "text-mist hover:text-white"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
