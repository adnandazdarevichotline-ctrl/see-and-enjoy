import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import MessageBubble from "@/components/mitrox/MessageBubble";

export default function ChatStream({ messages = [], pending = false, emptyState = null, assistant, voiceLang = "en-US" }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending]);

  if (messages.length === 0 && !pending) {
    return <div className="flex flex-1 items-center justify-center px-4 py-8">{emptyState}</div>;
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-4">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          role={message.role}
          content={message.content}
          mode={message.mode}
          label={assistant?.name}
          speakId={message.id}
          voiceLang={voiceLang}
        />
      ))}
      {pending ? (
        <div className="flex items-center gap-2 pl-9 text-[12px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
          {assistant ? `${assistant.short} is working` : "MITROX is working"}
        </div>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}