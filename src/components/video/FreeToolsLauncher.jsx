import { useState } from "react";
import { ArrowUpRight, Check, Copy, Wand2 } from "lucide-react";
import { FREE_TOOLS } from "@/lib/videoStudio";

export default function FreeToolsLauncher({ prompt }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">04 · Free AI video tools</p>
          <h2 className="mt-1 font-display text-sm font-semibold text-foreground">
            Generate the video prompt, then launch
          </h2>
        </div>
        <Wand2 className="h-4 w-4 shrink-0 text-gold/70" />
      </div>

      <textarea
        readOnly
        value={prompt}
        rows={7}
        className="mt-3 w-full resize-none rounded-lg border border-border bg-[#06121E] px-3 py-2 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none"
      />

      <button
        type="button"
        onClick={copy}
        className="mt-2 flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy prompt"}
      </button>

      <div className="mt-3 grid gap-1.5 sm:grid-cols-3">
        {FREE_TOOLS.map((tool) => (
          <a
            key={tool.name}
            href={tool.url}
            target="_blank"
            rel="noreferrer"
            className="group rounded-lg border border-border bg-[#06121E] px-2.5 py-2 transition-colors hover:border-gold/40"
          >
            <span className="flex items-center justify-between gap-1">
              <span className="font-display text-[11px] font-semibold text-foreground">{tool.name}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0 text-gold/70" />
            </span>
            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
              {tool.note}
            </span>
          </a>
        ))}
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground/70">
        Paste the prompt into any of the free tools, then bring the result back to CapCut to finish. No API key is needed
        anywhere in this studio.
      </p>
    </section>
  );
}