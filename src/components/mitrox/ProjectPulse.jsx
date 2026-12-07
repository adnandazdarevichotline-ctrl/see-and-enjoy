import { formatDistanceToNow } from "date-fns";
import { enUS } from "date-fns/locale";
import { GitBranch, Layers, NotebookPen } from "lucide-react";
import { projectTypeLabel, statusMeta } from "@/lib/mitrox";

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#1F2937] bg-[#0B0F19] text-sky-300">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[15px] font-semibold leading-tight text-foreground">{value}</span>
        <span className="block truncate text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      </span>
    </div>
  );
}

export default function ProjectPulse({ project, fileCount = 0, noteCount = 0 }) {
  if (!project) return null;
  const status = statusMeta(project.status);

  return (
    <div className="panel flex flex-wrap items-center gap-x-6 gap-y-3 px-3 py-3 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-sky-400/30 bg-sky-400/10 font-display text-[11px] font-bold text-sky-300">
          {project.name?.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-display text-sm font-semibold text-foreground">{project.name}</h2>
            <span className="pill shrink-0 border border-[#1F2937] bg-[#0B0F19] px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {status.label}
            </span>
          </div>
          <p className="truncate text-[11px] text-muted-foreground">
            {projectTypeLabel(project.app_type)}
            {project.updated_date
              ? ` · updated ${formatDistanceToNow(new Date(project.updated_date), { addSuffix: true, locale: enUS })}`
              : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Stat icon={Layers} label="Files" value={fileCount} />
        <Stat icon={NotebookPen} label="Notes" value={noteCount} />
        <Stat icon={GitBranch} label="Stack" value={project.stack?.length ? project.stack.join(" · ") : "—"} />
      </div>
    </div>
  );
}