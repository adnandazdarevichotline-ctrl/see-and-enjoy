import { Square, Volume2 } from "lucide-react";
import { speakText, stopSpeaking, useActiveSpeechId } from "@/lib/speech";
import { cn } from "@/lib/utils";

export default function SpeakButton({ text, id = "default", lang = "en-US", className }) {
  const activeId = useActiveSpeechId();
  const speaking = activeId === id;

  return (
    <button
      type="button"
      onClick={() => (speaking ? stopSpeaking() : speakText(text, { id, lang }))}
      title={speaking ? "Stop playback" : "Read this answer aloud"}
      aria-label={speaking ? "Stop playback" : "Read this answer aloud"}
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
        speaking
          ? "border-gold/60 bg-gold/15 text-gold"
          : "border-border text-muted-foreground hover:border-gold/40 hover:text-gold",
        className,
      )}
    >
      {speaking ? <Square className="h-2.5 w-2.5" /> : <Volume2 className="h-3 w-3" />}
    </button>
  );
}