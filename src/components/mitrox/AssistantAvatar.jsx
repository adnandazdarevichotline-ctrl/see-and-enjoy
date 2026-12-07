import { BookOpen, Building2, Code2, Crown, Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  architect: Code2,
  dubai: Globe2,
  facility: Building2,
  editor: BookOpen,
  concierge: Crown,
};

const TONES = {
  gold: "border-gold/40 bg-gold/10 text-gold",
  electric: "border-electric/40 bg-electric/10 text-electric",
};

export default function AssistantAvatar({ assistant, className }) {
  const Icon = ICONS[assistant.id] ?? Code2;

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md border",
        TONES[assistant.accent] ?? TONES.gold,
        className ?? "h-8 w-8",
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}