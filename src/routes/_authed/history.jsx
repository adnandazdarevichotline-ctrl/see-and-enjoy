const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { NotebookPen } from "lucide-react";

import { useAllNotes, useProjects } from "@/hooks/useWorkspaceData";
import { NOTE_KINDS } from "@/lib/mitrox";
import PageHeader from "@/components/mitrox/PageHeader";
import HistoryTimeline from "@/components/mitrox/HistoryTimeline";
import NoteFormDialog from "@/components/mitrox/NoteFormDialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/history")({
  head: () => ({ meta: [{ title: "Development History — MITROX BUILDER" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const queryClient = useQueryClient();
  const { data: projects = [] } = useProjects();
  const { data: notes = [], isLoading } = useAllNotes();
  const [projectFilter, setProjectFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(
    () =>
      notes.filter(
        (note) =>
          (projectFilter === "all" || note.project_id === projectFilter) &&
          (kindFilter === "all" || note.kind === kindFilter),
      ),
    [notes, projectFilter, kindFilter],
  );

  const remove = async (note) => {
    try {
      await db.entities.DevNote.delete(note.id);
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      toast.success("Note deleted");
    } catch (error) {
      toast.error(error?.message ?? "Could not delete the note");
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-4">
      <PageHeader
        eyebrow="Development history"
        title="Project journal"
        description="A running record of features, fixes, refactors and decisions across every project."
        actions={
          <Button
            onClick={() => setOpen(true)}
            className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            <NotebookPen className="h-4 w-4" />
            New note
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row">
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
        <Select value={kindFilter} onValueChange={setKindFilter}>
          <SelectTrigger className="h-9 w-full border-[#1F2937] bg-[#111827] text-[12px] sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-[#1F2937] bg-[#111827]">
            <SelectItem value="all">All kinds</SelectItem>
            {NOTE_KINDS.map((kind) => (
              <SelectItem key={kind.value} value={kind.value}>
                {kind.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="panel h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <HistoryTimeline notes={filtered} projects={projects} onDelete={remove} />
      )}

      <NoteFormDialog open={open} onOpenChange={setOpen} projects={projects} />
    </div>
  );
}