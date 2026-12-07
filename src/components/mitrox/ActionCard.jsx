import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENTS = {
  gold: {
    card: "border-gold/35 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(212,175,55,0.16),rgba(6,18,30,0.92))] hover:border-gold/60",
    index: "text-gold/60",
    title: "text-gold",
    icon: "border-gold/40 bg-gold/10 text-gold",
    meta: "text-gold/70",
  },
  electric: {
    card: "border-electric/30 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(28,163,236,0.16),rgba(6,18,30,0.92))] hover:border-electric/60",
    index: "text-electric/60",
    title: "text-electric",
    icon: "border-electric/40 bg-electric/10 text-electric",
    meta: "text-electric/70",
  },
  navy: {
    card: "border-gold/20 bg-[#0A1826] hover:border-gold/45",
    index: "text-gold/50",
    title: "text-foreground",
    icon: "border-gold/25 bg-white/[0.03] text-gold",
    meta: "text-muted-foreground",
  },
};

export default function ActionCard({
  index,
  title,
  description,
  meta,
  icon: Icon,
  accent = "gold",
  to,
  search,
  onClick,
  children,
}) {
  const tone = ACCENTS[accent] ?? ACCENTS.gold;
  const interactive = Boolean(to || onClick);

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg border", tone.icon)}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <span className={cn("font-mono text-[10px] tracking-[0.2em]", tone.index)}>{index}</span>
      </div>
      <h3 className={cn("mt-4 font-display text-[13px] font-semibold uppercase tracking-[0.16em]", tone.title)}>{title}</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{description}</p>
      {children}
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className={cn("font-mono text-[10px] uppercase tracking-[0.14em]", tone.meta)}>{meta}</span>
        {interactive ? (
          <ArrowUpRight className={cn("h-4 w-4 transition-transform group-hover:-translate-y-0.5", tone.title)} />
        ) : null}
      </div>
    </>
  );

  const base = cn("group flex h-full flex-col rounded-xl border p-4 transition-colors", tone.card);

  if (to) {
    return (
      <Link to={to} search={search} className={base}>
        {body}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(base, "text-left")}>
        {body}
      </button>
    );
  }

  return <div className={base}>{body}</div>;
}