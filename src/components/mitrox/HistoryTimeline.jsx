import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const KIND_STYLES = {
  feature: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  fix: "border-red-500/30 bg-red-500/10 text-red-300",
  refactor: "border-purple-400/30 bg-purple-400/10 text-purple-300",
  decision: "border-gold/30 bg-gold/10 text-gold",
  milestone: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
};

export default function HistoryTimeline({ notes = [], projects = [], onDelete }) {
  if (notes.length === 0) {
    return (
      <div className="panel flex flex-col items-center px-6 py-12 text-center">
        <p className="font-display text-sm font-semibold text-foreground">No development notes yet</p>
        <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
          Add a note whenever you finish a feature, fix a bug or make an architectural decision.
        </p>
      </div>
    );
  }

  const projectName = (id) => projects.find((project) => project.id === id)?.name ?? "Unassigned";

  return (
    <ol className="relative space-y-3 border-l border-[#1F2937] pl-4">
      {notes.map((note) => (
        <li key={note.id} className="relative">
          <span className="absolute -left-[21px] top-3 h-2 w-2 rounded-full bg-sky-400 ring-4 ring-[#0B0F19]" />
          <div className="panel p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "pill border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]",
                  KIND_STYLES[note.kind] ?? KIND_STYLES.feature,
                )}
              >
                {note.kind}
              </span>
              <span className="font-display text-[13px] font-semibold text-foreground">{note.title}</span>
              <span className="text-[10px] text-muted-foreground">· {projectName(note.project_id)}</span>
              <span className="ml-auto text-[10px] text-muted-foreground/70">
                {format(new Date(note.created_date), "d MMM yyyy, HH:mm", { locale: enUS })}
              </span>
              {onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(note)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
            {note.content ? (
              <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed text-muted-foreground">{note.content}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}