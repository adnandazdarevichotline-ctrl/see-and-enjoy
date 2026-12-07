import { Plus, Trash2 } from "lucide-react";
import { planDuration, sceneId } from "@/lib/videoStudio";

export default function ScenePlanEditor({ scenes, onChange, max = 10 }) {
  const update = (id, patch) =>
    onChange(scenes.map((scene) => (scene.id === id ? { ...scene, ...patch } : scene)));
  const remove = (id) => onChange(scenes.filter((scene) => scene.id !== id));
  const add = () => {
    if (scenes.length >= max) return;
    onChange([...scenes, { id: sceneId(), imagePrompt: "", subtitle: "", seconds: 5 }]);
  };

  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">02 · Scene plan</p>
          <h2 className="mt-1 font-display text-sm font-semibold text-foreground">Shots, subtitles and pacing</h2>
        </div>
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
          {scenes.length} scenes · {planDuration(scenes)}s
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {scenes.map((scene, index) => (
          <div key={scene.id} className="rounded-lg border border-border bg-[#06121E] p-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-gold/40 bg-gold/10 font-mono text-[9px] text-gold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <input
                value={scene.subtitle}
                onChange={(event) => update(scene.id, { subtitle: event.target.value })}
                placeholder="Subtitle line"
                className="min-w-0 flex-1 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground/60"
              />
              <input
                type="number"
                min={2}
                max={15}
                value={scene.seconds}
                onChange={(event) =>
                  update(scene.id, {
                    seconds: Math.max(2, Math.min(15, Number(event.target.value) || 2)),
                  })
                }
                className="w-11 shrink-0 rounded border border-border bg-[#0A1826] px-1 py-0.5 text-center font-mono text-[10px] text-muted-foreground outline-none"
              />
              <span className="shrink-0 font-mono text-[9px] text-muted-foreground">s</span>
              <button
                type="button"
                onClick={() => remove(scene.id)}
                disabled={scenes.length === 1}
                title="Remove scene"
                className="shrink-0 text-muted-foreground transition-colors hover:text-destructive disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              value={scene.imagePrompt}
              onChange={(event) => update(scene.id, { imagePrompt: event.target.value })}
              rows={2}
              placeholder="Image prompt for this scene"
              className="mt-2 w-full resize-none rounded border border-border bg-[#0A1826] px-2 py-1.5 text-[11px] leading-relaxed text-muted-foreground outline-none focus:border-gold/40"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={add}
        disabled={scenes.length >= max}
        className="mt-2 flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" />
        Add scene
      </button>
    </section>
  );
}