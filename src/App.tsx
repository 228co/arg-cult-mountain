import { DesktopLayout } from "@/components/layout/DesktopLayout";
import HomeScreen from "@/components/panels/HomeScreen";
import { ChatPanel } from "@/components/panels/ChatPanel";
import { GalleryPanel } from "@/components/panels/GalleryPanel";
import { NotesPanel } from "@/components/panels/NotesPanel";
import { FileManagerPanel } from "@/components/panels/FileManagerPanel";
import { MapPanel } from "@/components/panels/MapPanel";
import { InvestigationBoard } from "@/components/panels/InvestigationBoard";
import { usePanelStore } from "@/store/usePanelStore";
import { useGameStore } from "@/store/useGameStore";
import { IntroScreen } from "@/components/panels/IntroScreen";
import { EndingScreen } from "@/components/panels/EndingScreen";

export default function App() {
  const activePanel = usePanelStore((s) => s.activePanel);
  const showIntro = useGameStore((s) => s.showIntro);
  const showEnding = useGameStore((s) => s.showEnding);

  if (showIntro) {
    return <IntroScreen />;
  }

  if (showEnding) {
    return <EndingScreen />;
  }

  const renderPanel = () => {
    switch (activePanel) {
      case "home":
        return <HomeScreen />;
      case "chat":
        return <ChatPanel />;
      case "gallery":
        return <GalleryPanel />;
      case "notes":
        return <NotesPanel />;
      case "files":
        return <FileManagerPanel />;
      case "map":
        return <MapPanel />;
      case "investigation":
        return <InvestigationBoard />;
      default:
        return <HomeScreen />;
    }
  };

  return <DesktopLayout>{renderPanel()}</DesktopLayout>;
}
