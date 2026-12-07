const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { LogOut, Save, ShieldCheck } from "lucide-react";

import { useAuth } from "@/lib/AuthContext";
import { PROJECT_TYPES } from "@/lib/mitrox";
import PageHeader from "@/components/mitrox/PageHeader";
import MeshPanel from "@/components/mitrox/MeshPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "Settings — MITROX BUILDER" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, refresh, logout } = useAuth();
  const [fullName, setFullName] = useState("");
  const [appType, setAppType] = useState("web");
  const [mesh, setMesh] = useState({ intelligence: "", coordinator: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name ?? "");
    setAppType(user.mitrox_prefs?.default_app_type ?? "web");
    setMesh({
      intelligence: user.mitrox_prefs?.mesh?.intelligence ?? "",
      coordinator: user.mitrox_prefs?.mesh?.coordinator ?? "",
    });
  }, [user?.id]);

  const save = async () => {
    setSaving(true);
    try {
      await db.auth.updateMe({
        full_name: fullName.trim(),
        mitrox_prefs: { default_app_type: appType, mesh },
      });
      await refresh();
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error?.message ?? "Could not save your settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] space-y-4">
      <PageHeader
        eyebrow="Settings"
        title="Workspace settings"
        description="Your profile, development defaults and the MITROX mesh links this assistant can hand work to."
        actions={
          <Button
            onClick={save}
            disabled={saving}
            className="h-9 gap-1.5 rounded-lg bg-sky-400 px-3 text-[12px] font-semibold text-[#0B0F19] hover:bg-sky-300"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving…" : "Save settings"}
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <section className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Profile</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="full-name" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Full name
                </Label>
                <Input
                  id="full-name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your name"
                  className="h-10 border-[#1F2937] bg-[#0B0F19]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Email</Label>
                <Input
                  value={user?.email ?? ""}
                  readOnly
                  className="h-10 border-[#1F2937] bg-[#0B0F19] text-muted-foreground"
                />
              </div>
            </div>
          </section>

          <section className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Defaults</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Project type</Label>
                <Select value={appType} onValueChange={setAppType}>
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
                <p className="text-[11px] text-muted-foreground">Preselected when you create a new project.</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Role</Label>
                <div className="flex h-10 items-center gap-2 rounded-md border border-[#1F2937] bg-[#0B0F19] px-3 text-[12px] text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                  {user?.role === "admin" ? "Administrator" : "Member"}
                </div>
              </div>
            </div>
          </section>

          <section className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">MITROX mesh</p>
            <div className="mt-3">
              <MeshPanel endpoints={mesh} onChange={(id, value) => setMesh({ ...mesh, [id]: value })} />
            </div>
          </section>
        </div>

        <aside className="space-y-3">
          <div className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Session</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              You are signed in as {user?.email ?? "a MITROX user"}. Every project you create stays private to your
              account.
            </p>
            <Button
              variant="outline"
              onClick={logout}
              className="mt-3 h-9 w-full gap-1.5 rounded-lg border-[#1F2937] bg-[#111827] text-[12px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>

          <div className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">About</p>
            <p className="mt-2 font-display text-sm font-semibold text-foreground">MITROX BUILDER</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Development engine of the MITROX ecosystem. Writes, explains and debugs code, scaffolds projects and
              records every decision. Built to hand work to MITROX INTELLIGENCE and the central coordinator once those
              nodes are linked.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}