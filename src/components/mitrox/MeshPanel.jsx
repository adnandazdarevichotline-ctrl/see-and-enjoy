import { Link2, Network, Radio } from "lucide-react";
import { MESH_NODES } from "@/lib/mitrox";
import { Input } from "@/components/ui/input";

export default function MeshPanel({ endpoints = {}, onChange }) {
  return (
    <div className="space-y-3">
      {MESH_NODES.map((node) => {
        const linked = node.id === "builder" ? true : Boolean(endpoints?.[node.id]);
        return (
          <div key={node.id} className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3">
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#1F2937] bg-[#111827] text-sky-300">
                {node.id === "builder" ? <Radio className="h-3.5 w-3.5" /> : <Network className="h-3.5 w-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-[12px] font-semibold text-foreground">{node.name}</span>
                  <span className="pill flex items-center gap-1 border border-[#1F2937] px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    <span className={`h-1.5 w-1.5 rounded-full ${linked ? "bg-sky-400" : "bg-gold/70"}`} />
                    {node.id === "builder" ? "online" : linked ? "link configured" : "not linked"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{node.detail}</p>
              </div>
            </div>

            {node.id === "builder" ? (
              <p className="mt-2 font-mono text-[10px] text-muted-foreground/70">
                This workspace. Generates, explains and debugs code inside every MITROX project.
              </p>
            ) : (
              <div className="mt-2 flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <Input
                  value={endpoints?.[node.id] ?? ""}
                  onChange={(event) => onChange?.(node.id, event.target.value)}
                  placeholder={`https://${node.id}.mitrox.ai/api`}
                  className="h-8 border-[#1F2937] bg-[#111827] font-mono text-[11px]"
                />
              </div>
            )}
          </div>
        );
      })}
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Store the handoff endpoint for each node. MITROX BUILDER sends project context, files and development
        notes to a linked node once its endpoint is set.
      </p>
    </div>
  );
}