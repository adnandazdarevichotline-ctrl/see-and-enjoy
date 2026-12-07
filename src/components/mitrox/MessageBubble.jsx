import ReactMarkdown from "react-markdown";
import SpeakButton from "@/components/mitrox/SpeakButton";
import { cn } from "@/lib/utils";

const components = {
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  h3: ({ children }) => <h3 className="mb-1.5 mt-3 font-display text-sm font-semibold text-foreground first:mt-0">{children}</h3>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-electric underline underline-offset-2">
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-md border border-border bg-[#06121E] p-3 font-mono text-[12px] leading-5 text-slate-200">
      {children}
    </pre>
  ),
};

export default function MessageBubble({ role, content, mode, label, speakId, voiceLang = "en-US" }) {
  const isUser = role === "user";

  return (
    <div className={cn("flex w-full gap-2.5", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-display text-[10px] font-bold",
          isUser
            ? "border-border bg-elevated text-slate-300"
            : "border-gold/35 bg-gold/10 text-gold",
        )}
      >
        {isUser ? "YOU" : "MX"}
      </div>
      <div className={cn("min-w-0 max-w-[85%]", isUser && "text-right")}>
        {!isUser ? (
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold/80">
              {label ?? (mode && mode !== "build" ? mode : "MITROX")}
            </span>
            <SpeakButton text={content} id={speakId} lang={voiceLang} />
          </div>
        ) : null}
        <div
          className={cn(
            "rounded-lg border px-3 py-2 text-[13px] leading-relaxed",
            isUser
              ? "border-electric/20 bg-electric/10 text-slate-100"
              : "border-border bg-[#081724] text-slate-300",
          )}
        >
          <div className="md-body text-left">
            <ReactMarkdown components={components}>{content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}