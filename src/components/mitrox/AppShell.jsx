import { Outlet } from "@tanstack/react-router";
import NavRail from "@/components/mitrox/NavRail";
import TopBar from "@/components/mitrox/TopBar";

export default function AppShell() {
  return (
    <div className="relative min-h-screen bg-navy text-foreground">
      <div className="pointer-events-none fixed inset-0 grid-backdrop" />
      <div className="pointer-events-none fixed -top-56 left-1/2 h-[560px] w-[820px] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[150px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 h-[320px] w-[420px] rounded-full bg-electric/[0.06] blur-[130px]" />

      <NavRail />

      <div className="relative md:pl-[84px]">
        <TopBar />
        <main className="px-3 pb-28 pt-4 sm:px-4 md:px-6 md:pb-4 md:pt-5">
          <Outlet />
        </main>
        <footer className="px-4 pb-24 pt-2 text-center md:pb-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-gold/50">
            MITROX – Snaga znanja | Stvaramo bolju budućnost
          </p>
        </footer>
      </div>
    </div>
  );
}