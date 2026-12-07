import { Link } from "@tanstack/react-router";
import { FolderPlus, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NoProjectState({ message = "Select or create a project to start working." }) {
  return (
    <div className="panel panel-glow flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-400/10">
        <Cpu className="h-5 w-5 text-sky-300" />
      </span>
      <h2 className="mt-4 font-display text-lg font-semibold text-foreground">No active project</h2>
      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">{message}</p>
      <Button asChild className="mt-5 h-10 gap-2 rounded-lg bg-sky-400 text-[13px] font-semibold text-[#0B0F19] hover:bg-sky-300">
        <Link to="/projects">
          <FolderPlus className="h-4 w-4" />
          Go to projects
        </Link>
      </Button>
    </div>
  );
}