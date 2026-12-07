const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { LANGUAGES, languageFromPath } from "@/lib/mitrox";
import ResponsiveModal from "@/components/mitrox/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function FileFormDialog({ open, onOpenChange, projects = [], projectId = null, file = null }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ project_id: projectId ?? "", path: "", language: "javascript", content: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      file
        ? { project_id: file.project_id, path: file.path, language: file.language ?? "other", content: file.content ?? "" }
        : { project_id: projectId ?? projects[0]?.id ?? "", path: "", language: "javascript", content: "" },
    );
  }, [open, file, projectId, projects]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.path.trim() || !form.project_id || saving) return;
    setSaving(true);
    const payload = {
      project_id: form.project_id,
      path: form.path.trim(),
      language: form.language,
      content: form.content,
    };
    try {
      if (file) await db.entities.ProjectFile.update(file.id, payload);
      else await db.entities.ProjectFile.create(payload);
      await queryClient.invalidateQueries({ queryKey: ["files"] });
      toast.success(file ? "File updated" : "File created");
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message ?? "Could not save the file");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={file ? "Edit file" : "New file"}
      description="Files belong to one project and never mix with another project's code."
    >
      <form onSubmit={submit} className="space-y-3.5">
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

        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <div className="space-y-1.5">
            <Label htmlFor="file-path" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Path
            </Label>
            <Input
              id="file-path"
              value={form.path}
              onChange={(event) =>
                setForm({ ...form, path: event.target.value, language: languageFromPath(event.target.value) })
              }
              placeholder="src/components/Button.jsx"
              className="h-10 border-[#1F2937] bg-[#0B0F19] font-mono text-[12px]"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Language</Label>
            <Select value={form.language} onValueChange={(value) => setForm({ ...form, language: value })}>
              <SelectTrigger className="h-10 border-[#1F2937] bg-[#0B0F19]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#1F2937] bg-[#111827]">
                {LANGUAGES.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="file-content" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Content
          </Label>
          <Textarea
            id="file-content"
            value={form.content}
            onChange={(event) => setForm({ ...form, content: event.target.value })}
            rows={8}
            placeholder="// start writing"
            className="border-[#1F2937] bg-[#0B0F19] font-mono text-[12px]"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-10 text-[13px]">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || !form.path.trim() || !form.project_id}
            className="h-10 rounded-lg bg-sky-400 text-[13px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            {saving ? "Saving…" : file ? "Save file" : "Create file"}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}