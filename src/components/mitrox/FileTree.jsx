import { FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FileTree({ files = [], activeId, onSelect }) {
  if (files.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#1F2937] p-4 text-center text-[11px] text-muted-foreground">
        No files yet.
      </div>
    );
  }

  return (
    <div className="flex gap-1 overflow-x-auto pb-1 xl:flex-col xl:overflow-visible xl:pb-0">
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          onClick={() => onSelect(file)}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-2 text-left font-mono text-[11px] transition-colors xl:w-full",
            activeId === file.id
              ? "border-sky-400/30 bg-sky-400/10 text-sky-200"
              : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground",
          )}
        >
          <FileCode2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{file.path}</span>
        </button>
      ))}
    </div>
  );
}