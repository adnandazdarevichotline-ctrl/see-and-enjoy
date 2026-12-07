const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowLeft, ArrowUpRight, Code2, Loader2, MessagesSquare, Pencil, Sparkles } from "lucide-react";

import { mitroxScaffold } from "@/lib/server-fns";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjectFiles, useProjectNotes, useProjects } from "@/hooks/useWorkspaceData";
import { projectTypeLabel, statusMeta } from "@/lib/mitrox";
import PageHeader from "@/components/mitrox/PageHeader";
import ProjectFormDialog from "@/components/mitrox/ProjectFormDialog";
import HistoryTimeline from "@/components/mitrox/HistoryTimeline";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/projects/$projectId")({
  head: () => ({ meta: [{ title: "Project — MITROX BUILDER" }] }),
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { projectId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const scaffold = useServerFn(mitroxScaffold);
  const { data: projects = [], isLoading } = useProjects();
  const { selectProject } = useActiveProject(projects);
  const { data: files = [] } = useProjectFiles(projectId);
  const { data: notes = [] } = useProjectNotes(projectId);
  const [generating, setGenerating] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const project = projects.find((item) => item.id === projectId);

  if (isLoading) {
    return <div className="panel mx-auto h-64 max-w-4xl animate-pulse" />;
  }

  if (!project) {
    return (
      <div className="panel mx-auto max-w-lg p-8 text-center">
        <p className="font-display text-sm font-semibold text-foreground">Project not found</p>
        <p className="mt-1 text-[12px] text-muted-foreground">It may have been deleted, or it belongs to another account.</p>
        <Button asChild className="mt-4 h-9 rounded-lg bg-sky-400 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300">
          <Link to="/projects">Back to projects</Link>
        </Button>
      </div>
    );
  }

  const status = statusMeta(project.status);

  const openWorkspace = () => {
    selectProject(project.id);
    navigate({ to: "/workspace" });
  };

  const generateStructure = async () => {
    setGenerating(true);
    try {
      const result = await scaffold({
        data: {
          name: project.name,
          app_type: project.app_type || "web",
          description: project.description || "",
          stack: project.stack ?? [],
        },
      });
      if (result.files.length > 0) {
        await db.entities.ProjectFile.bulkCreate(
          result.files.map((file) => ({ ...file, project_id: project.id })),
        );
      }
      if (result.summary) {
        await db.entities.DevNote.create({
          project_id: project.id,
          title: `Starter structure for ${project.name}`,
          content: result.summary,
          kind: "milestone",
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["files", project.id] });
      await queryClient.invalidateQueries({ queryKey: ["notes", project.id] });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success(`${result.files.length} starter files generated`);
    } catch (error) {
      toast.error(error?.message ?? "Could not generate the structure");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1300px] space-y-4">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" />
        All projects
      </Link>

      <PageHeader
        eyebrow={projectTypeLabel(project.app_type)}
        title={project.name}
        description={project.description || "No description yet."}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setEditOpen(true)}
              className="h-9 gap-1.5 rounded-lg border-[#1F2937] bg-[#111827] text-[12px]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              onClick={generateStructure}
              disabled={generating}
              className="h-9 gap-1.5 rounded-lg bg-gold px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-gold/90"
            >
              {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              {generating ? "Generating" : "Generate structure"}
            </Button>
            <Button
              onClick={openWorkspace}
              className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
            >
              <Code2 className="h-3.5 w-3.5" />
              Workspace
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Status</p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-sm font-semibold text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            {status.label}
          </p>
        </div>
        <div className="panel p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Files</p>
          <p className="mt-1 font-display text-sm font-semibold text-foreground">{files.length}</p>
        </div>
        <div className="panel p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Development notes</p>
          <p className="mt-1 font-display text-sm font-semibold text-foreground">{notes.length}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="panel">
            <div className="flex items-center gap-2 border-b border-[#1F2937] px-3 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Files</span>
              <span className="ml-auto text-[10px] text-muted-foreground">{files.length} total</span>
            </div>
            {files.length === 0 ? (
              <p className="px-3 py-8 text-center text-[12px] text-muted-foreground">
                No files yet. Generate a starter structure or add a file in the workspace.
              </p>
            ) : (
              <ul className="divide-y divide-[#1F2937]">
                {files.map((file) => (
                  <li key={file.id}>
                    <button
                      type="button"
                      onClick={() => {
                        selectProject(project.id);
                        navigate({ to: "/workspace", search: { file: file.id } });
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="truncate font-mono text-[11px] text-slate-300">{file.path}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        {file.language || "text"}
                      </span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Recent history</p>
            <div className="mt-3">
              <HistoryTimeline notes={notes.slice(0, 4)} projects={projects} />
            </div>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="panel p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Stack</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {(project.stack ?? []).length === 0 ? (
                <span className="text-[11px] text-muted-foreground">No stack defined.</span>
              ) : (
                project.stack.map((item) => (
                  <span
                    key={item}
                    className="pill border border-[#1F2937] bg-[#0B0F19] px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                  >
                    {item}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="panel p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Architecture</p>
            <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed text-muted-foreground">
              {project.architecture || "No architecture notes recorded for this project yet."}
            </p>
          </div>

          <div className="panel p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Actions</p>
            <div className="mt-2 space-y-1.5">
              <Link
                to="/chat"
                className="flex h-9 items-center gap-2 rounded-md border border-[#1F2937] px-2.5 text-[12px] text-foreground hover:border-sky-400/30"
              >
                <MessagesSquare className="h-3.5 w-3.5 text-sky-300" />
                Open AI chat
              </Link>
              <Link
                to="/history"
                className="flex h-9 items-center gap-2 rounded-md border border-[#1F2937] px-2.5 text-[12px] text-foreground hover:border-sky-400/30"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                Development history
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} projects={projects} />
    </div>
  );
}