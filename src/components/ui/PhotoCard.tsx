import { motion } from "framer-motion";
import { MapPin, Clock, Eye } from "lucide-react";
import type { Photo } from "@/types/game";
import { useState } from "react";

interface PhotoCardProps {
  photo: Photo;
  onClick: () => void;
  isViewed: boolean;
}

export function PhotoCard({ photo, onClick, isViewed }: PhotoCardProps) {
  const [showHidden, setShowHidden] = useState(false);

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative group rounded-lg overflow-hidden border text-left w-full
        ${isViewed ? "border-cult-text-dim/50" : "border-cult-gold/50 animate-pulse-slow"}`}
    >
      <img
        src={photo.thumbnail}
        alt={photo.caption}
        className="w-full aspect-[4/3] object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-2 group-hover:translate-y-0 transition-transform">
        <p className="text-xs font-mono text-cult-text-bright truncate">{photo.caption}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="flex items-center gap-0.5 text-[10px] text-cult-text-dim">
            <Clock size={10} />
            {photo.timestamp}
          </span>
          <span className="flex items-center gap-0.5 text-[10px] text-cult-text-dim">
            <MapPin size={10} />
            {photo.gps.lat.toFixed(3)}, {photo.gps.lng.toFixed(3)}
          </span>
        </div>
      </div>
      {!isViewed && (
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cult-red-bright animate-pulse" />
      )}
      {photo.hiddenNote && (
        <div className="absolute top-0 left-0 right-0 p-1.5 bg-cult-bg/80 backdrop-blur-sm">
          <button
            onClick={(e) => { e.stopPropagation(); setShowHidden(!showHidden); }}
            className="flex items-center gap-1 text-[10px] text-cult-gold font-mono hover:text-cult-gold-dim"
          >
            <Eye size={10} />
            {showHidden ? "隐藏" : "显示隐写内容"}
          </button>
          {showHidden && (
            <p className="text-[10px] text-cult-red-bright font-mono mt-1 leading-relaxed">
              {photo.hiddenNote}
            </p>
          )}
        </div>
      )}
    </motion.button>
  );
}
