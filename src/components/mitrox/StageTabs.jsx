import { useState } from "react";
import { FileCode2, Play, ScrollText } from "lucide-react";
import { languageFromPath } from "@/lib/mitrox";
import { cn } from "@/lib/utils";
import CodeView from "@/components/mitrox/CodeView";

const TABS = [
  { value: "code", label: "Code", icon: FileCode2 },
  { value: "preview", label: "Preview", icon: Play },
  { value: "notes", label: "Notes", icon: ScrollText },
];

export default function StageTabs({ files = [], notes = [] }) {
  const [tab, setTab] = useState("code");
  const [fileId, setFileId] = useState(null);

  const activeFile = files.find((file) => file.id === fileId) ?? files[0] ?? null;
  const htmlFile = files.find((file) => languageFromPath(file.path) === "html");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-[#1F2937] px-2 py-1.5">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors",
              tab === item.value ? "bg-sky-400/10 text-sky-300" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <item.icon className="h-3.5 w-3.5" />
            {item.label}
          </button>
        ))}
        <span className="ml-auto hidden pr-1 font-mono text-[10px] text-muted-foreground/60 sm:inline">
          {files.length} files
        </span>
      </div>

      {tab === "code" ? (
        files.length === 0 ? (
          <Empty label="No files in this project yet" />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <div className="max-h-32 shrink-0 overflow-y-auto border-b border-[#1F2937] bg-[#111827] sm:max-h-none sm:w-48 sm:border-b-0 sm:border-r">
              {files.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setFileId(file.id)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left font-mono text-[11px] transition-colors",
                    activeFile?.id === file.id
                      ? "bg-sky-400/10 text-sky-200"
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
                  )}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{file.path}</span>
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <CodeView content={activeFile?.content ?? ""} maxHeightClass="max-h-[calc(100%-0px)] h-full" />
            </div>
          </div>
        )
      ) : null}

      {tab === "preview" ? (
        htmlFile ? (
          <iframe
            title="Project preview"
            sandbox="allow-scripts"
            srcDoc={htmlFile.content}
            className="min-h-0 flex-1 bg-white"
          />
        ) : (
          <Empty label="No HTML entry file in this project to preview" />
        )
      ) : null}

      {tab === "notes" ? (
        notes.length === 0 ? (
          <Empty label="No development notes for this project yet" />
        ) : (
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
            {notes.map((note) => (
              <div key={note.id} className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3">
                <div className="flex items-center gap-2">
                  <span className="pill border border-gold/30 bg-gold/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-gold">
                    {note.kind}
                  </span>
                  <span className="truncate font-display text-[12px] font-semibold text-foreground">{note.title}</span>
                </div>
                {note.content ? (
                  <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">{note.content}</p>
                ) : null}
              </div>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}

function Empty({ label }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-12 text-center text-[12px] text-muted-foreground">
      {label}
    </div>
  );
}