import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import PageHeader from "@/components/mitrox/PageHeader";
import AudioSourcePanel from "@/components/video/AudioSourcePanel";
import ScenePlanEditor from "@/components/video/ScenePlanEditor";
import VideoPreview from "@/components/video/VideoPreview";
import FreeToolsLauncher from "@/components/video/FreeToolsLauncher";
import useAudioSource from "@/hooks/useAudioSource";
import { ASPECTS, buildScenesFromIdea, composeVideoPrompt } from "@/lib/videoStudio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/video-studio")({
  head: () => ({ meta: [{ title: "Video Studio — MITROX DEKTRON" }] }),
  component: VideoStudioPage,
});

function VideoStudioPage() {
  const [idea, setIdea] = useState("");
  const [scenes, setScenes] = useState(() => buildScenesFromIdea(""));
  const [aspect, setAspect] = useState("16:9");
  const [seed, setSeed] = useState(4242);
  const audio = useAudioSource();
  const videoPrompt = composeVideoPrompt(idea, scenes, aspect);

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <PageHeader
        eyebrow="DEKTRON VIDEO STUDIO"
        title="07. Video Studio"
        description="Your own recorded voice, free AI-generated scenes and cinematic motion — exported as a downloadable clip. No paid API keys."
        actions={
          <span className="pill flex items-center gap-1.5 border border-gold/40 bg-gold/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
            <Sparkles className="h-3 w-3" />
            100% free
          </span>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">00 · Concept</p>
            <h2 className="mt-1 font-display text-sm font-semibold text-foreground">
              Describe the film, then build the scene plan
            </h2>
            <textarea
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              rows={3}
              placeholder="A MITROX executive introduces the Dubai partnership programme over a skyline at dusk…"
              className="mt-3 w-full resize-none rounded-lg border border-border bg-[#06121E] px-3 py-2 text-[12px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-gold/45"
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setScenes(buildScenesFromIdea(idea))}
                className="flex items-center gap-1.5 rounded-lg bg-gold px-3 py-2 font-display text-[11px] font-semibold text-[#06121E] transition-colors hover:bg-[#F3C64F]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Build scene plan
              </button>
              <button
                type="button"
                onClick={() => setSeed((current) => current + 7)}
                className="rounded-lg border border-border px-3 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
              >
                New image set
              </button>
              <div className="ml-auto flex gap-1">
                {ASPECTS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setAspect(item.value)}
                    className={cn(
                      "pill border px-2 py-1 font-mono text-[10px] transition-colors",
                      aspect === item.value
                        ? "border-gold/45 bg-gold/10 text-gold"
                        : "border-border text-muted-foreground hover:border-gold/30",
                    )}
                  >
                    {item.value}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <AudioSourcePanel
            audio={audio.audio}
            recording={audio.recording}
            error={audio.error}
            onFile={audio.acceptFile}
            onStart={audio.startRecording}
            onStop={audio.stopRecording}
            onClear={audio.clear}
          />

          <ScenePlanEditor scenes={scenes} onChange={setScenes} />
        </div>

        <div className="space-y-4">
          <VideoPreview scenes={scenes} audioUrl={audio.audio?.url} aspect={aspect} seed={seed} />
          <FreeToolsLauncher prompt={videoPrompt} />
        </div>
      </div>
    </div>
  );
}