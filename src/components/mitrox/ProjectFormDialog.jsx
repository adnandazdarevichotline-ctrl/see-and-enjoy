const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { PROJECT_STATUS, PROJECT_TYPES } from "@/lib/mitrox";
import { useActiveProject } from "@/hooks/useActiveProject";
import ResponsiveModal from "@/components/mitrox/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EMPTY = { name: "", description: "", app_type: "web", stack: "", status: "active" };

export default function ProjectFormDialog({ open, onOpenChange, project = null, projects = [], defaultType = "web" }) {
  const queryClient = useQueryClient();
  const { selectProject } = useActiveProject(projects);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      project
        ? {
            name: project.name ?? "",
            description: project.description ?? "",
            app_type: project.app_type ?? "web",
            stack: (project.stack ?? []).join(", "),
            status: project.status ?? "active",
          }
        : { ...EMPTY, app_type: defaultType },
    );
  }, [open, project, defaultType]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || saving) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      app_type: form.app_type,
      status: form.status,
      stack: form.stack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    try {
      if (project) {
        await db.entities.Project.update(project.id, payload);
        toast.success("Project updated");
      } else {
        const created = await db.entities.Project.create(payload);
        selectProject(created.id);
        toast.success(`${payload.name} created`);
      }
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message ?? "Could not save the project");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={project ? "Edit project" : "New project"}
      description="Every project keeps its own files, chat and development notes."
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="project-name" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Name
          </Label>
          <Input
            id="project-name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Nebula CRM"
            className="h-10 border-[#1F2937] bg-[#0B0F19]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="project-description" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Description
          </Label>
          <Textarea
            id="project-description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={3}
            placeholder="What the application does and who uses it"
            className="border-[#1F2937] bg-[#0B0F19] text-[13px]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Type</Label>
            <Select value={form.app_type} onValueChange={(value) => setForm({ ...form, app_type: value })}>
              <SelectTrigger className="h-10 border-[#1F2937] bg-[#0B0F19]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#1F2937] bg-[#111827]">
                {PROJECT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Status</Label>
            <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}>
              <SelectTrigger className="h-10 border-[#1F2937] bg-[#0B0F19]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#1F2937] bg-[#111827]">
                {PROJECT_STATUS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="project-stack" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Stack
          </Label>
          <Input
            id="project-stack"
            value={form.stack}
            onChange={(event) => setForm({ ...form, stack: event.target.value })}
            placeholder="React, Node, Postgres"
            className="h-10 border-[#1F2937] bg-[#0B0F19]"
          />
          <p className="text-[11px] text-muted-foreground">Separate technologies with commas.</p>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-10 text-[13px]">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || !form.name.trim()}
            className="h-10 rounded-lg bg-sky-400 text-[13px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            {saving ? "Saving…" : project ? "Save changes" : "Create project"}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}