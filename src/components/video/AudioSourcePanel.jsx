import { useRef } from "react";
import { Mic, Square, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AudioSourcePanel({ audio, recording, error, onFile, onStart, onStop, onClear }) {
  const inputRef = useRef(null);

  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">01 · Your voice</p>
          <h2 className="mt-1 font-display text-sm font-semibold text-foreground">
            Upload a recording or speak it now
          </h2>
        </div>
        <span className="pill shrink-0 border border-electric/30 bg-electric/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-electric">
          stays in browser
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-[#06121E] px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:border-gold/40"
        >
          <Upload className="h-3.5 w-3.5 text-gold" />
          Upload .mp3 / .wav / .m4a
        </button>
        <button
          type="button"
          onClick={recording ? onStop : onStart}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-medium transition-colors",
            recording
              ? "border-destructive/60 bg-destructive/15 text-destructive"
              : "border-border bg-[#06121E] text-foreground hover:border-gold/40",
          )}
        >
          {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-gold" />}
          {recording ? "Stop recording" : "Record live"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a"
        className="hidden"
        onChange={(event) => {
          onFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {audio ? (
        <div className="mt-3 rounded-lg border border-border bg-[#06121E] p-2">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate font-mono text-[10px] text-muted-foreground">{audio.name}</p>
            <button
              type="button"
              onClick={onClear}
              title="Remove audio"
              className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <audio src={audio.url} controls className="mt-2 w-full" />
        </div>
      ) : (
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          No audio yet. Without a voice track the clip runs on the scene timings only.
        </p>
      )}

      {recording ? <p className="mt-2 font-mono text-[10px] text-destructive">● recording…</p> : null}
      {error ? <p className="mt-2 text-[11px] text-destructive">{error}</p> : null}
    </section>
  );
}