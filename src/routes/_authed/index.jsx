import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BarChart3, Boxes, FolderKanban, Library, Settings2, Zap } from "lucide-react";
import ActionCard from "@/components/mitrox/ActionCard";
import StudioAnalytics from "@/components/mitrox/StudioAnalytics";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useAllFiles, useAllNotes, useProjects } from "@/hooks/useWorkspaceData";
import { ASSISTANTS } from "@/lib/assistants";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "MITROX — DEKTRON AI STUDIO" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: projects = [] } = useProjects();
  const { data: files = [] } = useAllFiles();
  const { data: notes = [] } = useAllNotes();
  const { project, selectProject } = useActiveProject(projects);
  const activeCount = projects.filter((item) => item.status === "active").length;

  useEffect(() => {
    if (!project && projects.length > 0) selectProject(projects[0].id);
  }, [project, projects, selectProject]);

  const scrollToAnalytics = () => {
    document.getElementById("analiza")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <section className="relative overflow-hidden rounded-xl border border-gold/25 bg-[#081724] px-4 py-5 sm:px-6 sm:py-7">
        <div className="pointer-events-none absolute inset-0 grid-backdrop opacity-70" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-electric/10 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-gold/10 blur-[100px]" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold/80">MITROX Ecosystem</p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
              MITROX <span className="text-gold/60">—</span> DEKTRON AI STUDIO
            </h1>
            <p className="mt-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.32em] text-electric">
              Intelligence in Action
            </p>
            <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
              MITROX BUILDER is an AI-powered development and operations studio for the MITROX ecosystem, equipped with
              specialized AI assistants for software architecture, B2B partnerships, publishing, and VIP concierge
              marketing.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-[#06121E] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-gold" />
              <span className="truncate">{project ? project.name : "no active project"}</span>
            </span>
            <Link
              to="/chat"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-2 font-display text-[12px] font-semibold text-[#06121E] transition-colors hover:bg-[#F3C64F]"
            >
              Open command chat
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <ActionCard
          index="01"
          title="Pokreni DEKTRON"
          accent="gold"
          icon={Zap}
          to="/chat"
          search={{ assistant: "architect" }}
          description="AI Command Chat with the five specialized MITROX operators."
          meta={`${ASSISTANTS.length} OPERATORS ONLINE`}
        />
        <ActionCard
          index="02"
          title="Projekti"
          accent="electric"
          icon={FolderKanban}
          to="/projects"
          description="Tasks and active projects across all five MITROX businesses."
          meta={`${projects.length} projects · ${activeCount} active`}
        />
        <ActionCard
          index="03"
          title="Podešavanja"
          accent="navy"
          icon={Settings2}
          to="/settings"
          description="System and assistant configuration for the studio."
          meta="Studio configuration"
        />
        <ActionCard
          index="04"
          title="Memorija"
          accent="electric"
          icon={Library}
          to="/history"
          description="Saved notes, activity log and the knowledge base."
          meta={`${notes.length} notes · ${files.length} files`}
        />
        <ActionCard
          index="05"
          title="AI Moduli"
          accent="navy"
          icon={Boxes}
          description="Quick launcher for all five specialized AI operators."
          meta="Direct launch"
        >
          <ul className="mt-3 grid grid-cols-2 gap-1">
            {ASSISTANTS.map((assistant) => (
              <li key={assistant.id}>
                <Link
                  to="/chat"
                  search={{ assistant: assistant.id }}
                  className="flex items-center justify-between gap-1 rounded-md border border-border/70 bg-[#06121E] px-2 py-1.5 text-[10px] text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
                >
                  <span className="truncate">
                    {assistant.number}. {assistant.short}
                  </span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-gold/70" />
                </Link>
              </li>
            ))}
          </ul>
        </ActionCard>
        <ActionCard
          index="06"
          title="Analiza"
          accent="gold"
          icon={BarChart3}
          onClick={scrollToAnalytics}
          description="System analytics, active tasks count and operator status."
          meta={`${activeCount} active tasks`}
        />
      </div>

      <StudioAnalytics
        projectCount={projects.length}
        activeCount={activeCount}
        fileCount={files.length}
        noteCount={notes.length}
      />
    </div>
  );
}