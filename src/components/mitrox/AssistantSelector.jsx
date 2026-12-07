import { ASSISTANTS } from "@/lib/assistants";
import AssistantAvatar from "@/components/mitrox/AssistantAvatar";
import { cn } from "@/lib/utils";

export default function AssistantSelector({ value, onChange }) {
  return (
    <div className="border-b border-border bg-[#081724] px-3 py-2.5 sm:px-4">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">Active assistant</span>
        <span className="hidden truncate text-[10px] text-muted-foreground sm:inline">
          Each specialist keeps its own conversation
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-gold/80">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
          {ASSISTANTS.length} OPERATORS ONLINE
        </span>
      </div>
      <div className="-mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {ASSISTANTS.map((assistant) => {
          const active = assistant.id === value;
          return (
            <button
              key={assistant.id}
              type="button"
              onClick={() => onChange(assistant.id)}
              title={assistant.description}
              className={cn(
                "group flex min-w-[152px] shrink-0 items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors",
                active
                  ? assistant.accent === "electric"
                    ? "border-electric/50 bg-electric/10"
                    : "border-gold/50 bg-gold/10"
                  : "border-border bg-[#0A1826] hover:border-gold/35",
              )}
            >
              <AssistantAvatar assistant={assistant} className="h-7 w-7" />
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate font-display text-[11px] font-semibold",
                    active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {assistant.number}. {assistant.short}
                </span>
                <span className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  {assistant.tagline}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}