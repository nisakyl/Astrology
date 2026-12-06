export function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line/70 bg-ink/80 p-5 shadow-lg shadow-black/20 ${className}`}>
      {title && <h2 className="mb-3 font-serif text-lg text-gold-soft">{title}</h2>}
      {children}
    </section>
  );
}

export function Pill({ tone, children }: { tone: "good" | "warn" | "neutral" | "gold"; children: React.ReactNode }) {
  const tones = {
    good: "bg-good/15 text-good border-good/30",
    warn: "bg-warn/15 text-warn border-warn/30",
    neutral: "bg-panel text-mist border-line",
    gold: "bg-gold/15 text-gold border-gold/30",
  };
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${tones[tone]}`}>{children}</span>;
}

export function Loading({ text }: { text: string }) {
  return <p className="animate-pulse py-16 text-center text-mist">{text}</p>;
}
