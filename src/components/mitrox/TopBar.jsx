import { Link } from "@tanstack/react-router";
import { ChevronDown, FolderKanban, Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjects } from "@/hooks/useWorkspaceData";
import { initials, projectTypeLabel, statusMeta } from "@/lib/mitrox";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TopBar() {
  const { user } = useAuth();
  const { data: projects = [] } = useProjects();
  const { project, selectProject } = useActiveProject(projects);
  const status = project ? statusMeta(project.status) : null;

  return (
    <header className="sticky top-0 z-30 border-b border-[#123048] bg-[#06121E]/85 backdrop-blur">
      <div className="flex min-h-[60px] items-center gap-2 px-3 sm:gap-3 sm:px-4 md:px-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex min-h-[40px] min-w-0 items-center gap-2 rounded-lg border border-[#123048] bg-[#0A1826] px-2.5 py-1.5 text-left transition-colors hover:border-gold/30"
            >
              <FolderKanban className="h-4 w-4 shrink-0 text-gold" />
              <span className="min-w-0">
                <span className="block truncate font-display text-[13px] font-semibold leading-tight text-foreground">
                  {project?.name ?? "Select project"}
                </span>
                <span className="block truncate text-[10px] leading-tight text-muted-foreground">
                  {project ? projectTypeLabel(project.app_type) : "No active project"}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64 border-[#123048] bg-[#0A1826]">
            <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Active project
            </DropdownMenuLabel>
            {projects.length === 0 ? (
              <div className="px-2 py-2 text-xs text-muted-foreground">No projects yet.</div>
            ) : (
              projects.map((item) => (
                <DropdownMenuItem key={item.id} onClick={() => selectProject(item.id)} className="gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span className="truncate">{item.name}</span>
                </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator className="bg-[#123048]" />
            <DropdownMenuItem asChild>
              <Link to="/projects" className="cursor-pointer text-gold">
                Manage projects
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {status ? (
          <span className="hidden items-center gap-1.5 rounded-full border border-[#123048] bg-[#0A1826] px-2.5 py-1 text-[10px] font-medium text-muted-foreground sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {status.label}
          </span>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-3 rounded-full border border-[#123048] bg-[#0A1826] px-3 py-1.5 lg:flex">
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
              BUILDER online
            </span>
            <span className="h-3 w-px bg-[#123048]" />
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
              MESH standby
            </span>
          </div>

          <Button asChild size="sm" className="h-9 gap-1.5 rounded-lg bg-gold px-2.5 text-[13px] font-semibold text-[#06121E] hover:bg-[#F3C64F]">
            <Link to="/projects">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New project</span>
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#123048] bg-[#123048] font-display text-[11px] font-semibold text-gold"
              >
                {initials(user?.full_name ?? user?.email ?? "")}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 border-[#123048] bg-[#0A1826]">
              <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                {user?.email ?? "Signed in"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#123048]" />
              <DropdownMenuItem asChild>
                <Link to="/settings" className="cursor-pointer">
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/history" className="cursor-pointer">
                  Development history
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}