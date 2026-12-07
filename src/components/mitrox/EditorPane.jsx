import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function EditorPane({ file, value, onChange, onSave, saving, dirty }) {
  if (!file) {
    return (
      <div className="panel flex min-h-[320px] flex-1 items-center justify-center p-6 text-center text-[12px] text-muted-foreground">
        Select a file to open it in the editor.
      </div>
    );
  }

  return (
    <div className="panel flex min-h-[380px] flex-1 flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#1F2937] px-3 py-2">
        <span className="truncate font-mono text-[11px] text-sky-200">{file.path}</span>
        <span className="pill hidden border border-[#1F2937] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground sm:inline">
          {file.language || "text"}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {dirty ? <span className="text-[10px] text-gold">unsaved</span> : null}
          <Button
            size="sm"
            onClick={onSave}
            disabled={saving || !dirty}
            className={cn(
              "h-8 gap-1.5 rounded-md px-2.5 text-[11px] font-semibold",
              dirty
                ? "bg-sky-400 text-[#0B0F19] hover:bg-sky-300"
                : "bg-[#1F2937] text-muted-foreground hover:bg-[#1F2937]",
            )}
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        className="min-h-[320px] flex-1 resize-none bg-[#0B0F19] p-3 font-mono text-[12px] leading-[1.7] text-slate-200 outline-none"
      />
    </div>
  );
}