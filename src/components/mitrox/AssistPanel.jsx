import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bug, Check, Lightbulb, Loader2, ScanText, Wand2 } from "lucide-react";
import { mitroxCodeAssist } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

const TASKS = [
  { value: "explain", label: "Explain", icon: ScanText },
  { value: "fix", label: "Fix errors", icon: Bug },
  { value: "improve", label: "Improve", icon: Lightbulb },
];

export default function AssistPanel({ file, content, project, onApply }) {
  const assist = useServerFn(mitroxCodeAssist);
  const [task, setTask] = useState("explain");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!file || pending) return;
    setPending(true);
    setError(null);
    try {
      const response = await assist({
        data: {
          code: content,
          language: file.language || "text",
          path: file.path,
          task,
          project: project
            ? { name: project.name, app_type: project.app_type, stack: project.stack ?? [], description: project.description ?? "" }
            : null,
        },
      });
      setResult({ ...response, task });
    } catch (err) {
      setError(err?.message ?? "The MITROX engine could not answer.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="panel flex flex-col overflow-hidden">
      <div className="flex items-center gap-1.5 border-b border-[#1F2937] px-3 py-2">
        <Wand2 className="h-3.5 w-3.5 text-gold" />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">AI assist</span>
      </div>

      <div className="space-y-2 p-3">
        <div className="flex flex-wrap gap-1.5">
          {TASKS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTask(item.value)}
              className={cn(
                "pill flex items-center gap-1.5 border px-2.5 py-1 text-[11px] transition-colors",
                task === item.value
                  ? "border-sky-400/40 bg-sky-400/15 text-sky-200"
                  : "border-[#1F2937] text-muted-foreground hover:text-foreground",
              )}
            >
              <item.icon className="h-3 w-3" />
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={run}
          disabled={pending || !file}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#1F2937] text-[12px] font-medium text-foreground transition-colors hover:bg-[#374151] disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          {pending ? "Analysing file" : "Run on this file"}
        </button>
      </div>

      {error ? (
        <div className="mx-3 mb-3 rounded-md border border-red-500/30 bg-red-500/10 p-2.5 text-[11px] leading-relaxed text-red-300">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto border-t border-[#1F2937] p-3">
          <p className="text-[12px] leading-relaxed text-slate-300">{result.summary}</p>
          {result.code && result.code !== content ? (
            <button
              type="button"
              onClick={() => onApply(result.code)}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-sky-400/40 bg-sky-400/10 text-[11px] font-semibold text-sky-200 hover:bg-sky-400/20"
            >
              <Check className="h-3.5 w-3.5" />
              Apply {result.task === "fix" ? "corrected" : "improved"} code
            </button>
          ) : null}
        </div>
      ) : (
        <p className="border-t border-[#1F2937] p-3 text-[11px] leading-relaxed text-muted-foreground">
          Explain, fix or improve the open file. Results stay in this panel until you apply them.
        </p>
      )}
    </div>
  );
}