const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FilePlus2, FolderKanban } from "lucide-react";

import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjectFiles, useProjects } from "@/hooks/useWorkspaceData";
import PageHeader from "@/components/mitrox/PageHeader";
import FileTree from "@/components/mitrox/FileTree";
import EditorPane from "@/components/mitrox/EditorPane";
import AssistPanel from "@/components/mitrox/AssistPanel";
import FileFormDialog from "@/components/mitrox/FileFormDialog";
import NoProjectState from "@/components/mitrox/NoProjectState";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/workspace")({
  head: () => ({ meta: [{ title: "Code Workspace — MITROX BUILDER" }] }),
  validateSearch: (search) => ({ file: typeof search.file === "string" ? search.file : undefined }),
  component: WorkspacePage,
});

function WorkspacePage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { data: projects = [] } = useProjects();
  const { project, selectProject } = useActiveProject(projects);
  const { data: files = [] } = useProjectFiles(project?.id);
  const [activeFileId, setActiveFileId] = useState(search.file ?? null);
  const [content, setContent] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newFileOpen, setNewFileOpen] = useState(false);

  useEffect(() => {
    if (!project && projects.length > 0) selectProject(projects[0].id);
  }, [project, projects, selectProject]);

  const activeFile = files.find((file) => file.id === activeFileId) ?? files[0] ?? null;

  useEffect(() => {
    setContent(activeFile?.content ?? "");
    setDirty(false);
  }, [activeFile?.id, activeFile?.content]);

  const save = async () => {
    if (!activeFile || saving) return;
    setSaving(true);
    try {
      await db.entities.ProjectFile.update(activeFile.id, { content });
      await queryClient.invalidateQueries({ queryKey: ["files", project?.id] });
      setDirty(false);
      toast.success(`${activeFile.path} saved`);
    } catch (error) {
      toast.error(error?.message ?? "Could not save the file");
    } finally {
      setSaving(false);
    }
  };

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <PageHeader eyebrow="Workspace" title="Code workspace" description="Open, edit and save the files of the active project." />
        <NoProjectState message="Pick a project to open its files in the editor." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <PageHeader
        eyebrow="Workspace"
        title={project.name}
        description="Edit files, save changes and let MITROX BUILDER explain, fix or improve the open file."
        actions={
          <>
            <Button asChild variant="outline" className="h-9 gap-1.5 rounded-lg border-[#1F2937] bg-[#111827] text-[12px]">
              <Link to="/projects/$projectId" params={{ projectId: project.id }}>
                <FolderKanban className="h-3.5 w-3.5" />
                Overview
              </Link>
            </Button>
            <Button
              onClick={() => setNewFileOpen(true)}
              className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New file
            </Button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[210px_minmax(0,1fr)_320px]">
        <div className="panel p-2">
          <p className="px-1 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Files</p>
          <FileTree files={files} activeId={activeFile?.id} onSelect={(file) => setActiveFileId(file.id)} />
        </div>

        <EditorPane
          file={activeFile}
          value={content}
          onChange={(value) => {
            setContent(value);
            setDirty(true);
          }}
          onSave={save}
          saving={saving}
          dirty={dirty}
        />

        <AssistPanel
          file={activeFile}
          content={content}
          project={project}
          onApply={(code) => {
            setContent(code);
            setDirty(true);
            toast.success("Result applied to the editor");
          }}
        />
      </div>

      <FileFormDialog
        open={newFileOpen}
        onOpenChange={setNewFileOpen}
        projects={projects}
        projectId={project.id}
      />
    </div>
  );
}