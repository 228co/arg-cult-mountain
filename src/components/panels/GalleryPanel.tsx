import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Clock, X, Eye } from "lucide-react";
import { photos } from "@/data/photos";
import type { Photo } from "@/types/game";
import { PhotoCard } from "@/components/ui/PhotoCard";
import { Modal } from "@/components/ui/Modal";
import { useGameStore } from "@/store/useGameStore";
import { usePanelStore } from "@/store/usePanelStore";

export function GalleryPanel() {
  const viewItem = useGameStore((s) => s.viewItem);
  const viewedItems = useGameStore((s) => s.viewedItems);
  const unlockedItems = useGameStore((s) => s.unlockedItems);
  const discoverClue = useGameStore((s) => s.discoverClue);
  const checkAndUnlock = useGameStore((s) => s.checkAndUnlock);
  const setActivePanel = usePanelStore((s) => s.setActivePanel);

  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showHidden, setShowHidden] = useState(false);

  const visiblePhotos = photos.filter(
    (p) => !p.unlockCondition || unlockedItems.includes(p.unlockCondition)
  );

  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      setSelectedPhoto(photo);
      setShowHidden(false);
      viewItem(photo.id);

      if (photo.id === "photo_symbols" && photo.hiddenNote) {
        discoverClue("clue_symbols");
      }
      if (photo.id === "photo_night" && photo.hiddenNote) {
        discoverClue("clue_fire_ritual");
      }

      checkAndUnlock();
    },
    [viewItem, discoverClue, checkAndUnlock]
  );

  const handleClose = useCallback(() => {
    setSelectedPhoto(null);
    setShowHidden(false);
  }, []);

  const handleGpsClick = useCallback(() => {
    setSelectedPhoto(null);
    setActivePanel("map");
  }, [setActivePanel]);

  return (
    <div className="h-full flex flex-col bg-cult-bg">
      {/* 标题栏 */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-cult-border">
        <h2 className="font-mono text-lg text-cult-text-bright">相册</h2>
        <span className="font-mono text-xs text-cult-text-dim bg-cult-surface px-2 py-0.5 rounded border border-cult-border">
          {visiblePhotos.length} 张照片
        </span>
      </div>

      {/* 照片网格 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-3 gap-2">
          {visiblePhotos.map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              onClick={() => handlePhotoClick(photo)}
              isViewed={viewedItems.includes(photo.id)}
            />
          ))}
        </div>

        {visiblePhotos.length === 0 && (
          <div className="flex items-center justify-center h-full text-cult-text-dim font-mono text-sm">
            暂无照片
          </div>
        )}
      </div>

      {/* 详情弹窗 */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cult-surface border border-cult-border rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
              style={{
                boxShadow:
                  "0 0 20px rgba(139, 0, 0, 0.05), inset 0 0 30px rgba(0, 0, 0, 0.3)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 关闭按钮 */}
              <button
                onClick={handleClose}
                className="absolute top-3 right-3 z-10 text-cult-text-dim hover:text-cult-text transition-colors bg-cult-bg/60 rounded-full p-1"
              >
                <X size={20} />
              </button>

              {/* 全尺寸图片 */}
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.caption}
                className="w-full aspect-video object-cover rounded-t-lg"
              />

              {/* 信息区域 */}
              <div className="p-5 space-y-3">
                {/* 描述 */}
                <p className="font-mono text-sm text-cult-text-bright">
                  {selectedPhoto.caption}
                </p>

                {/* 时间和位置 */}
                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-1.5 text-xs text-cult-text-dim font-mono">
                    <Clock size={14} />
                    {selectedPhoto.timestamp}
                  </span>
                  <button
                    onClick={handleGpsClick}
                    className="flex items-center gap-1.5 text-xs text-cult-gold hover:text-cult-gold-dim transition-colors font-mono cursor-pointer"
                  >
                    <MapPin size={14} />
                    {selectedPhoto.gps.lat.toFixed(3)},{" "}
                    {selectedPhoto.gps.lng.toFixed(3)}
                  </button>
                </div>

                {/* 隐藏笔记切换 */}
                {selectedPhoto.hiddenNote && (
                  <div>
                    <button
                      onClick={() => setShowHidden(!showHidden)}
                      className="flex items-center gap-1.5 text-xs text-cult-gold font-mono hover:text-cult-gold-dim transition-colors"
                    >
                      <Eye size={14} />
                      {showHidden ? "隐藏隐写内容" : "显示隐写内容"}
                    </button>

                    <AnimatePresence>
                      {showHidden && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2 p-3 bg-cult-red/20 border border-cult-red/30 rounded">
                            <p className="text-xs text-cult-red-bright font-mono leading-relaxed">
                              {selectedPhoto.hiddenNote}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
