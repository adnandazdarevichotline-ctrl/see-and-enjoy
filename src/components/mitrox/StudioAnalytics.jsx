import { ASSISTANTS } from "@/lib/assistants";
import AssistantAvatar from "@/components/mitrox/AssistantAvatar";

export default function StudioAnalytics({ projectCount = 0, activeCount = 0, fileCount = 0, noteCount = 0 }) {
  const stats = [
    { label: "Projects", value: projectCount },
    { label: "Active tasks", value: activeCount },
    { label: "Files", value: fileCount },
    { label: "Knowledge notes", value: noteCount },
  ];

  return (
    <section id="analiza" className="scroll-mt-24 rounded-xl border border-gold/20 bg-[#0A1826] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">Analiza</p>
          <h2 className="mt-1 font-display text-base font-semibold text-foreground">System analytics & operator status</h2>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-electric">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-electric" />
          live
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-[#06121E] px-3 py-2.5">
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 font-display text-xl font-semibold text-gold">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-4 grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
        {ASSISTANTS.map((assistant) => (
          <li key={assistant.id} className="flex items-center gap-2 rounded-lg border border-border bg-[#06121E] px-2.5 py-2">
            <AssistantAvatar assistant={assistant} className="h-7 w-7" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-semibold text-foreground">
                {assistant.number}. {assistant.short}
              </span>
              <span className="block truncate text-[10px] text-muted-foreground">{assistant.role}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-gold/80">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              online
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}