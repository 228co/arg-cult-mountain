import { motion } from "framer-motion";
import type { Clue } from "@/types/game";
import { MessageCircle, Image, FileText, Folder, MapPin } from "lucide-react";

interface ClueNodeProps {
  clue: Clue;
  x: number;
  y: number;
  isDiscovered: boolean;
  isSelected: boolean;
  onClick: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  cult_info: "border-cult-red text-cult-red",
  personal: "border-cult-gold text-cult-gold",
  location: "border-blue-500/70 text-blue-400",
  ritual: "border-purple-500/70 text-purple-400",
};

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  chat: <MessageCircle size={10} />,
  photo: <Image size={10} />,
  note: <FileText size={10} />,
  file: <Folder size={10} />,
  map: <MapPin size={10} />,
};

export function ClueNode({ clue, x, y, isDiscovered, isSelected, onClick }: ClueNodeProps) {
  const colorClass = CATEGORY_COLORS[clue.category] || "border-cult-text-dim text-cult-text-dim";

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: isDiscovered ? 1 : 0.3,
        x,
        y,
      }}
      whileHover={{ scale: 1.1 }}
      onClick={onClick}
      className={`absolute px-2.5 py-1.5 rounded-full border font-mono text-[11px] transition-all
        ${isDiscovered ? colorClass : "border-cult-text-dim/20 text-cult-text-dim/30"}
        ${isSelected ? "ring-2 ring-cult-red-bright" : ""}
        ${isDiscovered ? "cursor-pointer" : "cursor-not-allowed"}
        bg-cult-surface/90 backdrop-blur-sm`}
      style={{ left: 0, top: 0 }}
    >
      <span className="flex items-center gap-1">
        {SOURCE_ICONS[clue.sourceType]}
        {clue.name}
      </span>
    </motion.button>
  );
}
