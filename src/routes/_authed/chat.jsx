import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowUpRight, Code2, FolderOpen } from "lucide-react";
import AssistantChat from "@/components/mitrox/AssistantChat";
import PageHeader from "@/components/mitrox/PageHeader";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjectFiles, useProjectNotes, useProjects } from "@/hooks/useWorkspaceData";
import { projectTypeLabel } from "@/lib/mitrox";

export const Route = createFileRoute("/_authed/chat")({
  validateSearch: (search) => ({
    assistant: typeof search.assistant === "string" ? search.assistant : undefined,
  }),
  head: () => ({ meta: [{ title: "AI Command Chat — MITROX DEKTRON" }] }),
  component: ChatPage,
});

function ChatPage() {
  const { assistant } = Route.useSearch();
  const { data: projects = [] } = useProjects();
  const { project, selectProject } = useActiveProject(projects);
  const { data: files = [] } = useProjectFiles(project?.id);
  const { data: notes = [] } = useProjectNotes(project?.id);

  useEffect(() => {
    if (!project && projects.length > 0) selectProject(projects[0].id);
  }, [project, projects, selectProject]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-4">
      <PageHeader
        eyebrow="DEKTRON AI STUDIO"
        title="AI Command Chat"
        description="Five specialized MITROX operators. Each keeps its own role, its own system prompt and its own conversation."
        actions={
          project ? (
            <Link
              to="/workspace"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-[#0A1826] px-3 text-[12px] font-medium text-foreground hover:border-gold/40"
            >
              <Code2 className="h-3.5 w-3.5 text-gold" />
              Code workspace
            </Link>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
        <section className="panel flex h-[78vh] min-h-[560px] flex-col overflow-hidden">
          <AssistantChat
            key={assistant ?? "default"}
            project={project}
            initialAssistant={assistant}
          />
        </section>

        {project ? (
          <aside className="space-y-3">
            <div className="panel p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">Context</p>
              <p className="mt-1.5 font-display text-[13px] font-semibold text-foreground">{project.name}</p>
              <p className="text-[11px] text-muted-foreground">{projectTypeLabel(project.app_type)}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {(project.stack ?? []).map((item) => (
                  <span
                    key={item}
                    className="pill border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Files</dt>
                  <dd className="font-display text-sm font-semibold text-gold">{files.length}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Notes</dt>
                  <dd className="font-display text-sm font-semibold text-gold">{notes.length}</dd>
                </div>
              </dl>
            </div>

            <div className="panel p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">Project files</p>
              <ul className="mt-2 space-y-1">
                {files.slice(0, 6).map((file) => (
                  <li key={file.id} className="truncate font-mono text-[11px] text-muted-foreground">
                    {file.path}
                  </li>
                ))}
                {files.length === 0 ? <li className="text-[11px] text-muted-foreground">No files yet.</li> : null}
              </ul>
              <Link
                to="/projects/$projectId"
                params={{ projectId: project.id }}
                className="mt-3 flex items-center gap-1 text-[11px] font-medium text-gold hover:text-[#F3C64F]"
              >
                <FolderOpen className="h-3 w-3" />
                Project overview
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        ) : (
          <aside className="space-y-3">
            <div className="panel p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">No active project</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                The assistant answers anyway, but without your files as context. Pick a project to ground the Architect
                in its code.
              </p>
              <Link
                to="/projects"
                className="mt-3 flex items-center gap-1 text-[11px] font-medium text-gold hover:text-[#F3C64F]"
              >
                <FolderOpen className="h-3 w-3" />
                Choose a project
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}