const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";

import PageHeader from "@/components/mitrox/PageHeader";
import ProjectCard from "@/components/mitrox/ProjectCard";
import ProjectFormDialog from "@/components/mitrox/ProjectFormDialog";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjects } from "@/hooks/useWorkspaceData";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/projects")({
  head: () => ({ meta: [{ title: "Projects — MITROX BUILDER" }] }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const queryClient = useQueryClient();
  const { data: projects = [], isLoading } = useProjects();
  const { projectId, selectProject } = useActiveProject(projects);
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter(
      (project) =>
        project.name?.toLowerCase().includes(term) ||
        project.description?.toLowerCase().includes(term) ||
        (project.stack ?? []).some((item) => item.toLowerCase().includes(term)),
    );
  }, [projects, query]);

  const removeProject = async (project) => {
    try {
      await db.entities.ProjectFile.deleteMany({ project_id: project.id });
      await db.entities.ChatMessage.deleteMany({ project_id: project.id });
      await db.entities.DevNote.deleteMany({ project_id: project.id });
      await db.entities.Project.delete(project.id);
      if (projectId === project.id) selectProject(null);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success(`${project.name} deleted`);
    } catch (error) {
      toast.error(error?.message ?? "Could not delete the project");
    }
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Each project keeps its own files, chat sessions and development history."
        actions={
          <Button
            onClick={() => setOpen(true)}
            className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            <Plus className="h-4 w-4" />
            New project
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search projects, stacks…"
          className="h-9 border-[#1F2937] bg-[#111827] pl-8 text-[12px]"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="panel h-52 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel flex flex-col items-center px-6 py-14 text-center">
          <p className="font-display text-sm font-semibold text-foreground">
            {projects.length === 0 ? "No projects yet" : "No project matches your search"}
          </p>
          <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
            {projects.length === 0
              ? "Create a project to give MITROX BUILDER a codebase, a chat history and its own development notes."
              : "Try a different name, stack or description."}
          </p>
          {projects.length === 0 ? (
            <Button
              onClick={() => setOpen(true)}
              className="mt-4 h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
            >
              <Plus className="h-4 w-4" />
              Create project
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isActive={projectId === project.id}
              onSelect={selectProject}
              onDelete={removeProject}
            />
          ))}
        </div>
      )}

      <ProjectFormDialog
        open={open}
        onOpenChange={setOpen}
        projects={projects}
        defaultType={user?.mitrox_prefs?.default_app_type ?? "web"}
      />
    </div>
  );
}