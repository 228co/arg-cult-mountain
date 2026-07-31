import {
  Home,
  MessageCircle,
  Image,
  FileText,
  FolderOpen,
  MapPin,
  Search,
  LogOut,
} from "lucide-react";
import { usePanelStore } from "@/store/usePanelStore";
import { useGameStore } from "@/store/useGameStore";
import type { PanelId } from "@/types/game";

const NAV_ITEMS: { id: PanelId; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "主屏幕", icon: <Home size={18} /> },
  { id: "chat", label: "消息", icon: <MessageCircle size={18} /> },
  { id: "gallery", label: "相册", icon: <Image size={18} /> },
  { id: "notes", label: "备忘录", icon: <FileText size={18} /> },
  { id: "files", label: "文件", icon: <FolderOpen size={18} /> },
  { id: "map", label: "地图", icon: <MapPin size={18} /> },
  { id: "investigation", label: "调查板", icon: <Search size={18} /> },
];

export function Sidebar() {
  const activePanel = usePanelStore((s) => s.activePanel);
  const setActivePanel = usePanelStore((s) => s.setActivePanel);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <div className="w-16 h-full flex flex-col items-center py-3 border-r border-cult-border bg-cult-bg">
      {/* Logo */}
      <div className="w-10 h-10 rounded-full border border-cult-red/50 flex items-center justify-center mb-4">
        <span className="font-display text-sm text-cult-red-bright">归</span>
      </div>

      {/* Nav items */}
      <div className="flex-1 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePanel(item.id)}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group relative
              ${activePanel === item.id
                ? "bg-cult-red/20 text-cult-red-bright"
                : "text-cult-text-dim hover:text-cult-text hover:bg-cult-border/50"
              }`}
            title={item.label}
          >
            {item.icon}
            <span className="absolute left-12 bg-cult-surface border border-cult-border text-cult-text text-xs font-mono px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Reset */}
      <button
        onClick={resetGame}
        className="w-10 h-10 rounded-lg flex items-center justify-center text-cult-text-dim hover:text-cult-red-bright hover:bg-cult-red/10 transition-all"
        title="重置游戏"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}
