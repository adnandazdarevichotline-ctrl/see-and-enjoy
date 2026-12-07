import { useState } from "react";
import { ArrowUp, Loader2, Mic, Volume2, VolumeX } from "lucide-react";
import { CHAT_MODES } from "@/lib/mitrox";
import AssistantBadge from "@/components/mitrox/AssistantBadge";
import { VOICE_LANGS, speechSynthesisSupported, useSpeechRecognition } from "@/lib/speech";
import { cn } from "@/lib/utils";

const MAX_MESSAGE = 50000;

export default function PromptComposer({
  onSend,
  pending = false,
  mode = "build",
  onModeChange,
  assistant,
  placeholder = "Describe what to build, paste code to debug, or ask about the project…",
  voiceMode = false,
  onVoiceModeChange,
  voiceLang = "bs-BA",
  onVoiceLangChange,
}) {
  const [value, setValue] = useState("");
  const { supported, listening, error, start, stop } = useSpeechRecognition({
    lang: voiceLang,
    onText: (chunk) => setValue((prev) => (prev ? `${prev.trimEnd()} ${chunk}` : chunk)),
  });

  const submit = () => {
    const text = value.trim();
    if (!text || pending) return;
    if (listening) stop();
    setValue("");
    onSend(text);
  };

  const voiceReady = speechSynthesisSupported();

  return (
    <div className="border-t border-border bg-[#081724] px-3 py-3 sm:px-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {assistant ? <AssistantBadge assistant={assistant} /> : null}
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onVoiceModeChange?.(!voiceMode)}
            title="Read every new answer aloud automatically"
            className={cn(
              "pill flex items-center gap-1 border px-2 py-0.5 text-[10px] font-medium transition-colors",
              voiceMode
                ? "border-gold/45 bg-gold/10 text-gold"
                : "border-border text-muted-foreground hover:border-gold/30 hover:text-foreground",
            )}
          >
            {voiceMode ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
            Voice mode
          </button>
          {CHAT_MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              title={item.hint}
              onClick={() => onModeChange?.(item.value)}
              className={cn(
                "pill border px-2 py-0.5 text-[10px] font-medium transition-colors",
                mode === item.value
                  ? "border-gold/45 bg-gold/10 text-gold"
                  : "border-border text-muted-foreground hover:border-gold/30 hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end gap-2 rounded-lg border border-border bg-[#06121E] p-2 transition-colors focus-within:border-gold/50">
        <textarea
          value={value}
          maxLength={MAX_MESSAGE}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          rows={2}
          placeholder={placeholder}
          className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-1 py-1 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70"
        />
        <select
          value={voiceLang}
          onChange={(event) => {
            if (listening) stop();
            onVoiceLangChange?.(event.target.value);
          }}
          title="Dictation and playback language"
          className="mb-0.5 h-9 shrink-0 rounded-md border border-border bg-[#0A1826] px-1 font-mono text-[10px] text-muted-foreground outline-none focus:border-gold/50"
        >
          {VOICE_LANGS.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={listening ? stop : start}
          disabled={!supported}
          title={
            supported
              ? listening
                ? "Stop dictation"
                : "Dictate with your voice"
              : "Voice dictation needs Chrome or Edge"
          }
          aria-label={listening ? "Stop dictation" : "Start dictation"}
          className={cn(
            "mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors",
            listening
              ? "animate-pulse border-destructive/60 bg-destructive/15 text-destructive"
              : "border-border text-muted-foreground hover:border-gold/40 hover:text-gold",
            !supported && "cursor-not-allowed opacity-40",
          )}
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={pending || !value.trim()}
          className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gold text-[#06121E] transition-colors hover:bg-[#F3C64F] disabled:cursor-not-allowed disabled:bg-elevated disabled:text-muted-foreground"
          aria-label="Send prompt"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-muted-foreground/60">
        <span>Enter to send · Shift+Enter for a new line</span>
        {listening ? <span className="text-gold">· listening…</span> : null}
        {!voiceReady && voiceMode ? <span className="text-destructive">· playback unavailable</span> : null}
        {error ? <span className="text-destructive">· {error}</span> : null}
        <span className="ml-auto">
          {value.length.toLocaleString("en-US")} / {MAX_MESSAGE.toLocaleString("en-US")}
        </span>
      </div>
    </div>
  );
}