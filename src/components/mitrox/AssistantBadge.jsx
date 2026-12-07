import { cn } from "@/lib/utils";

export default function AssistantBadge({ assistant, className }) {
  const gold = assistant.accent !== "electric";

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-full border px-2.5 py-1",
        gold ? "border-gold/45 bg-gold/10 text-gold" : "border-electric/45 bg-electric/10 text-electric",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", gold ? "bg-gold" : "bg-electric")} />
      <span className="truncate font-display text-[11px] font-semibold tracking-wide">{assistant.name}</span>
      <span className="hidden shrink-0 text-[10px] text-muted-foreground sm:inline">{assistant.role}</span>
    </span>
  );
}