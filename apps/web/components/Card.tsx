export function Card({ title, children, className = "", action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`rise rounded-[28px] border border-line bg-ink p-6 ${className}`}>
      {title && (
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Pill({ tone, children }: { tone: "good" | "warn" | "neutral" | "accent"; children: React.ReactNode }) {
  const tones = {
    good: "text-good border-good/30",
    warn: "text-warn border-warn/30",
    neutral: "text-mist border-line",
    accent: "text-accent border-accent/30",
  };
  return <span className={`inline-block rounded-full border px-3 py-0.5 text-xs ${tones[tone]}`}>{children}</span>;
}

export function Loading({ text }: { text: string }) {
  return <p className="animate-pulse py-16 text-center text-mist">{text}</p>;
}
