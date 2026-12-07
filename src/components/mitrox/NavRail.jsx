import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Clapperboard,
  Code2,
  Files,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  MoreHorizontal,
  Settings,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const PRIMARY = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Chat", icon: MessagesSquare },
  { to: "/video-studio", label: "Video Studio", icon: Clapperboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/workspace", label: "Workspace", icon: Code2 },
  { to: "/files", label: "Files", icon: Files },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

const MOBILE = PRIMARY.slice(0, 4);
const MORE = PRIMARY.slice(4);

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}

export default function NavRail() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[84px] flex-col items-center border-r border-[#123048] bg-[#06121E]/90 backdrop-blur md:flex">
        <Link to="/" className="flex h-[68px] w-full flex-col items-center justify-center gap-1 border-b border-[#123048]">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-gold/30 bg-gold/10 font-display text-sm font-bold text-gold">
            MX
          </span>
          <span className="font-display text-[9px] font-semibold tracking-[0.22em] text-muted-foreground">MITROX</span>
        </Link>

        <nav className="flex flex-1 flex-col items-center gap-1 overflow-y-auto py-3">
          {PRIMARY.map((item) => {
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group flex w-[68px] flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-medium tracking-wide transition-colors",
                  active
                    ? "bg-gold/10 text-gold ring-1 ring-inset ring-gold/30"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
                )}
              >
                <item.icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
          title={`Sign out ${user?.full_name ?? ""}`}
        >
          <LogOut className="h-4 w-4" />
        </button>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#123048] bg-[#06121E]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE.map((item) => {
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] font-medium",
                  active ? "text-gold" : "text-muted-foreground",
                )}
              >
                <item.icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            );
          })}
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetTrigger asChild>
              <button type="button" className="flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] font-medium text-muted-foreground">
                <MoreHorizontal className="h-5 w-5" />
                More
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl border-[#123048] bg-[#0A1826]">
              <SheetHeader className="text-left">
                <SheetTitle className="font-display text-sm tracking-[0.18em] text-muted-foreground">MITROX BUILDER</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-1 pb-4">
                {MORE.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-[48px] items-center gap-3 rounded-lg px-3 text-sm",
                      isActive(pathname, item.to) ? "bg-gold/10 text-gold" : "text-foreground hover:bg-white/5",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={logout}
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
}