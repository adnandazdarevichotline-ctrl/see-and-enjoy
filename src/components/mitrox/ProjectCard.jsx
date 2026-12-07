import { formatDistanceToNow } from "date-fns";
import { enUS } from "date-fns/locale";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, MoreHorizontal, Trash2 } from "lucide-react";
import { projectTypeLabel, statusMeta } from "@/lib/mitrox";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ProjectCard({ project, isActive, onSelect, onDelete }) {
  const status = statusMeta(project.status);

  return (
    <div
      className={cn(
        "panel flex flex-col p-4 transition-colors",
        isActive ? "panel-glow" : "hover:border-[#374151]",
      )}
    >
      <div className="flex items-start gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#1F2937] bg-[#0B0F19] font-display text-[11px] font-bold text-sky-300">
          {project.name?.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-sm font-semibold text-foreground">{project.name}</h3>
          <p className="truncate text-[11px] text-muted-foreground">{projectTypeLabel(project.app_type)}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground"
              aria-label="Project actions"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="border-[#1F2937] bg-[#111827]">
            <DropdownMenuItem onClick={() => onSelect(project.id)} className="gap-2">
              <Check className="h-3.5 w-3.5" />
              Set as active
            </DropdownMenuItem>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem onSelect={(event) => event.preventDefault()} className="gap-2 text-red-300">
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete project
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-[#1F2937] bg-[#111827]">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">Delete {project.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the project and every file, chat message and development note inside it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(project)}
                    className="bg-red-500 text-white hover:bg-red-400"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="mt-3 line-clamp-2 min-h-[34px] text-[12px] leading-relaxed text-muted-foreground">
        {project.description || "No description yet."}
      </p>

      <div className="mt-3 flex flex-wrap gap-1">
        {(project.stack ?? []).slice(0, 4).map((item) => (
          <span
            key={item}
            className="pill border border-[#1F2937] bg-[#0B0F19] px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#1F2937] pt-3">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              status.value === "active" ? "bg-sky-400" : status.value === "shipped" ? "bg-emerald-400" : "bg-gold/70",
            )}
          />
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{status.label}</span>
          {isActive ? <span className="ml-1 text-[10px] text-sky-300">· active</span> : null}
        </div>
        <Link
          to="/projects/$projectId"
          params={{ projectId: project.id }}
          className="flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:text-sky-200"
        >
          Open
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground/70">
        Updated {formatDistanceToNow(new Date(project.updated_date ?? project.created_date), { addSuffix: true, locale: enUS })}
      </p>
    </div>
  );
}