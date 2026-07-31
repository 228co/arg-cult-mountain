import { useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Image,
  FileText,
  FolderOpen,
  MapPin,
  Search,
  Lock,
  Wifi,
  Signal,
  Battery,
} from "lucide-react";
import { usePanelStore } from "@/store/usePanelStore";
import { useGameStore } from "@/store/useGameStore";
import type { PanelId } from "@/types/game";

interface AppDefinition {
  id: PanelId;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { size?: number | string }>;
  locked: boolean;
}

const APP_DEFINITIONS: Omit<AppDefinition, "locked">[] = [
  { id: "chat", label: "消息", icon: MessageCircle },
  { id: "gallery", label: "相册", icon: Image },
  { id: "notes", label: "备忘录", icon: FileText },
  { id: "files", label: "文件", icon: FolderOpen },
  { id: "map", label: "地图", icon: MapPin },
  { id: "investigation", label: "调查板", icon: Search },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.4,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.85 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
};

export default function HomeScreen() {
  const { setActivePanel } = usePanelStore();
  const gamePhase = useGameStore((s) => s.gamePhase);

  const apps: AppDefinition[] = useMemo(
    () =>
      APP_DEFINITIONS.map((app) => ({
        ...app,
        locked: app.id === "investigation"
          ? gamePhase === "intro" || gamePhase === "phase1"
          : false,
      })),
    [gamePhase],
  );

  const handleAppPress = useCallback(
    (app: AppDefinition) => {
      if (app.locked) return;
      setActivePanel(app.id);
    },
    [setActivePanel],
  );

  return (
    <div className="flex items-center justify-center w-full h-full bg-cult-bg p-4">
      {/* 手机外框 */}
      <div className="relative w-[375px] h-[700px] rounded-[3rem] border-[6px] border-neutral-700 bg-black shadow-2xl shadow-black/60 overflow-hidden">
        {/* 壁纸背景 */}
        <div className="absolute inset-0 -m-[6px]">
          <div
            className="w-full h-full bg-gradient-to-b from-[#1a1625] via-[#0d1117] to-[#0a0a0f]"
            aria-hidden
          >
            {/* 山脉剪影 */}
            <svg
              className="absolute bottom-0 left-0 w-full"
              viewBox="0 0 375 400"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                d="M0 400 L0 280 Q30 240 60 260 L90 200 Q110 170 130 210 L160 140 Q180 100 200 160 L230 110 Q250 70 270 130 L300 90 Q320 60 340 120 L375 180 L375 400 Z"
                fill="#0d0d14"
              />
              <path
                d="M0 400 L0 320 Q50 290 90 310 L130 270 Q155 250 175 280 L210 220 Q235 180 255 230 L285 190 Q310 160 330 200 L375 250 L375 400 Z"
                fill="#0a0a10"
              />
            </svg>
            {/* 月光效果 */}
            <div className="absolute top-16 right-12 w-20 h-20 rounded-full bg-[#2a2040]/30 blur-2xl" />
            <div className="absolute top-24 right-14 w-10 h-10 rounded-full bg-[#c8c8d0]/10 blur-md" />
            {/* 点缀雾气 */}
            <div className="absolute bottom-1/3 left-0 right-0 h-32 bg-gradient-to-t from-[#0d1117]/60 to-transparent blur-xl" />
          </div>
        </div>

        {/* 状态栏 */}
        <div className="relative z-20 flex items-center justify-between px-7 pt-3 pb-1 text-cult-text-bright/80 font-medium text-[11px]">
          <div className="flex items-center gap-1.5 w-16">
            <Signal size={11} strokeWidth={2.5} />
            <Wifi size={11} strokeWidth={2.5} />
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 text-xs font-bold tracking-wide">
            09:41
          </div>
          <div className="flex items-center gap-1.5 w-16 justify-end">
            <Battery size={13} strokeWidth={2.5} />
            <span className="text-[10px] font-mono">100%</span>
          </div>
        </div>

        {/* App 图标网格 */}
        <motion.div
          className="relative z-20 grid grid-cols-3 gap-y-7 gap-x-5 px-10 pt-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {apps.map((app) => (
            <motion.div
              key={app.id}
              className="flex flex-col items-center gap-1.5 cursor-pointer"
              variants={itemVariants}
              whileTap={app.locked ? undefined : { scale: 0.88 }}
              onClick={() => handleAppPress(app)}
            >
              {/* 图标容器 */}
              <div
                className={`
                  relative w-[60px] h-[60px] rounded-2xl flex items-center justify-center
                  transition-all duration-300 select-none
                  ${app.locked
                    ? "bg-cult-surface/60 border border-cult-border/50 opacity-50"
                    : "bg-cult-surface/80 border border-cult-border/60 hover:border-cult-red/60 hover:shadow-[0_0_18px_rgba(139,0,0,0.25)]"
                  }
                `}
              >
                <app.icon
                  size={28}
                  strokeWidth={1.6}
                  className={
                    app.locked
                      ? "text-cult-text-dim"
                      : "text-cult-text-bright/90"
                  }
                />

                {/* 锁定遮罩 */}
                {app.locked && (
                  <div className="absolute inset-0 rounded-2xl flex items-center justify-center bg-black/30">
                    <Lock
                      size={14}
                      strokeWidth={2.5}
                      className="text-cult-red/70"
                    />
                  </div>
                )}
              </div>

              {/* 标签 */}
              <span
                className={`text-[10px] leading-tight font-mono tracking-wide text-center ${
                  app.locked ? "text-cult-text-dim/60" : "text-cult-text-dim"
                }`}
              >
                {app.label}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* 底部 Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-32 h-1 rounded-full bg-cult-text-bright/20" />
      </div>
    </div>
  );
}
