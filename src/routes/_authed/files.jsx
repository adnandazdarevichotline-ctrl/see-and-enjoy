const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, FilePlus2, Pencil, Search, Trash2 } from "lucide-react";

import { useActiveProject } from "@/hooks/useActiveProject";
import { useAllFiles, useProjects } from "@/hooks/useWorkspaceData";
import PageHeader from "@/components/mitrox/PageHeader";
import FileFormDialog from "@/components/mitrox/FileFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/files")({
  head: () => ({ meta: [{ title: "File Manager — MITROX BUILDER" }] }),
  component: FilesPage,
});

function FilesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: projects = [] } = useProjects();
  const { data: files = [], isLoading } = useAllFiles();
  const { selectProject } = useActiveProject(projects);
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const projectName = (id) => projects.find((project) => project.id === id)?.name ?? "Unassigned";

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return files.filter((file) => {
      const matchesProject = projectFilter === "all" || file.project_id === projectFilter;
      const matchesTerm = !term || file.path?.toLowerCase().includes(term);
      return matchesProject && matchesTerm;
    });
  }, [files, projectFilter, query]);

  const openInWorkspace = (file) => {
    selectProject(file.project_id);
    navigate({ to: "/workspace", search: { file: file.id } });
  };

  const download = (file) => {
    const blob = new Blob([file.content ?? ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.path?.split("/").pop() || "file.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const remove = async (file) => {
    try {
      await db.entities.ProjectFile.delete(file.id);
      await queryClient.invalidateQueries({ queryKey: ["files"] });
      toast.success(`${file.path} deleted`);
    } catch (error) {
      toast.error(error?.message ?? "Could not delete the file");
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-4">
      <PageHeader
        eyebrow="Library"
        title="File manager"
        description="Every file across your projects, filterable by project and searchable by path."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            <FilePlus2 className="h-4 w-4" />
            New file
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by path…"
            className="h-9 border-[#1F2937] bg-[#111827] pl-8 text-[12px]"
          />
        </div>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="h-9 w-full border-[#1F2937] bg-[#111827] text-[12px] sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-[#1F2937] bg-[#111827]">
            <SelectItem value="all">All projects</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="panel overflow-hidden">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_90px_120px] gap-2 border-b border-[#1F2937] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:grid">
          <span>Path</span>
          <span>Project</span>
          <span>Language</span>
          <span className="text-right">Actions</span>
        </div>

        {isLoading ? (
          <div className="space-y-2 p-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-9 animate-pulse rounded bg-[#1F2937]/60" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-10 text-center text-[12px] text-muted-foreground">
            {files.length === 0 ? "No files yet. Create one to get started." : "No file matches this filter."}
          </p>
        ) : (
          <ul className="divide-y divide-[#1F2937]">
            {filtered.map((file) => (
              <li
                key={file.id}
                className="grid gap-1 px-3 py-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_90px_120px] sm:items-center sm:gap-2"
              >
                <button
                  type="button"
                  onClick={() => openInWorkspace(file)}
                  className="truncate text-left font-mono text-[11px] text-slate-300 hover:text-sky-300"
                >
                  {file.path}
                </button>
                <span className="truncate text-[11px] text-muted-foreground">{projectName(file.project_id)}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {file.language || "text"}
                </span>
                <div className="flex items-center gap-1 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => download(file)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    aria-label="Download file"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(file);
                      setDialogOpen(true);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    aria-label="Edit file"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(file)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-300"
                    aria-label="Delete file"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <FileFormDialog
        open={dialogOpen}
        onOpenChange={(value) => {
          setDialogOpen(value);
          if (!value) setEditing(null);
        }}
        projects={projects}
        file={editing}
      />
    </div>
  );
}