import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { NoiseOverlay, ScanLines, VignetteOverlay } from "@/components/effects/BackgroundEffects";

interface DesktopLayoutProps {
  children: React.ReactNode;
}

export function DesktopLayout({ children }: DesktopLayoutProps) {
  return (
    <div className="h-full flex flex-col bg-cult-bg text-cult-text overflow-hidden">
      <TopBar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
      <NoiseOverlay />
      <ScanLines />
      <VignetteOverlay />
    </div>
  );
}
