const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { NOTE_KINDS } from "@/lib/mitrox";
import ResponsiveModal from "@/components/mitrox/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function NoteFormDialog({ open, onOpenChange, projects = [], projectId = null }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ project_id: projectId ?? "", title: "", content: "", kind: "feature" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ project_id: projectId ?? projects[0]?.id ?? "", title: "", content: "", kind: "feature" });
  }, [open, projectId, projects]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || saving) return;
    setSaving(true);
    try {
      await db.entities.DevNote.create({
        project_id: form.project_id || null,
        title: form.title.trim(),
        content: form.content.trim(),
        kind: form.kind,
      });
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      toast.success("Note added to the history");
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message ?? "Could not save the note");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title="New development note"
      description="Record what changed, why, and what comes next."
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Project</Label>
            <Select value={form.project_id} onValueChange={(value) => setForm({ ...form, project_id: value })}>
              <SelectTrigger className="h-10 border-[#1F2937] bg-[#0B0F19]">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent className="border-[#1F2937] bg-[#111827]">
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Kind</Label>
            <Select value={form.kind} onValueChange={(value) => setForm({ ...form, kind: value })}>
              <SelectTrigger className="h-10 border-[#1F2937] bg-[#0B0F19]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#1F2937] bg-[#111827]">
                {NOTE_KINDS.map((kind) => (
                  <SelectItem key={kind.value} value={kind.value}>
                    {kind.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="note-title" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Title
          </Label>
          <Input
            id="note-title"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Added pipeline board"
            className="h-10 border-[#1F2937] bg-[#0B0F19]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="note-content" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Details
          </Label>
          <Textarea
            id="note-content"
            value={form.content}
            onChange={(event) => setForm({ ...form, content: event.target.value })}
            rows={5}
            placeholder="What changed and what comes next"
            className="border-[#1F2937] bg-[#0B0F19] text-[13px]"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-10 text-[13px]">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || !form.title.trim()}
            className="h-10 rounded-lg bg-sky-400 text-[13px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            {saving ? "Saving…" : "Add note"}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}