import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, FileText } from "lucide-react";
import { notes } from "@/data/notes";
import type { Note } from "@/types/game";
import { NoteViewer } from "@/components/ui/NoteViewer";
import { useGameStore } from "@/store/useGameStore";

export function NotesPanel() {
  const viewItem = useGameStore((s) => s.viewItem);
  const viewedItems = useGameStore((s) => s.viewedItems);
  const unlockedItems = useGameStore((s) => s.unlockedItems);
  const unlockItem = useGameStore((s) => s.unlockItem);
  // unlockItem 预留给后续交互逻辑使用
  void unlockItem;
  const discoverClue = useGameStore((s) => s.discoverClue);
  const checkAndUnlock = useGameStore((s) => s.checkAndUnlock);

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [revealedRedacted, setRevealedRedacted] = useState<Set<string>>(new Set());

  // ========== 笔记排序（按日期降序） ==========
  const sortedNotes = useMemo(() => {
    return [...notes].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, []);

  const selectedNote = useMemo(() => {
    return sortedNotes.find((n) => n.id === selectedNoteId) ?? null;
  }, [sortedNotes, selectedNoteId]);

  // ========== 判断笔记是否锁定 ==========
  const isNoteLocked = useCallback(
    (note: Note): boolean => {
      if (!note.isLocked) return false;
      if (!note.unlockCondition) return false;
      return !unlockedItems.includes(note.unlockCondition);
    },
    [unlockedItems]
  );

  // ========== 点击笔记 ==========
  const handleNoteClick = useCallback(
    (note: Note) => {
      if (isNoteLocked(note)) return;
      setSelectedNoteId(note.id);

      // 首次查看
      if (!viewedItems.includes(note.id)) {
        viewItem(note.id);

        if (note.id === "note_cult") {
          discoverClue("clue_cult_name");
          discoverClue("clue_password");
        }
        if (note.id === "note_final") {
          discoverClue("clue_final_note");
        }

        checkAndUnlock();
      }
    },
    [isNoteLocked, viewedItems, viewItem, discoverClue, checkAndUnlock]
  );

  // ========== 揭示红标内容 ==========
  const handleRevealRedacted = useCallback(() => {
    if (!selectedNoteId) return;
    setRevealedRedacted((prev) => {
      const next = new Set(prev);
      next.add(selectedNoteId);
      return next;
    });
    discoverClue("clue_fire_ritual");
  }, [selectedNoteId, discoverClue]);

  // ========== 渲染 ==========
  return (
    <div className="h-full flex bg-cult-bg overflow-hidden">
      {/* ===== 左侧备忘录列表 ===== */}
      <div className="w-[240px] flex-shrink-0 border-r border-cult-border bg-cult-surface flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-cult-border">
          <h2 className="font-display text-lg text-cult-text-bright">备忘录</h2>
          <span className="font-mono text-xs text-cult-text-dim bg-cult-bg px-2 py-0.5 rounded border border-cult-border">
            {sortedNotes.length}
          </span>
        </div>

        {/* 笔记列表 */}
        <div className="flex-1 overflow-y-auto">
          {sortedNotes.map((note) => {
            const locked = isNoteLocked(note);
            const isSelected = selectedNoteId === note.id;

            return (
              <motion.button
                key={note.id}
                onClick={() => handleNoteClick(note)}
                disabled={locked}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`w-full text-left px-4 py-3 border-b border-cult-border/50 transition-colors
                  ${
                    isSelected
                      ? "bg-cult-red/10 border-l-2 border-l-cult-red"
                      : "border-l-2 border-l-transparent hover:bg-cult-border/30"
                  }
                  ${locked ? "cursor-not-allowed" : "cursor-pointer"}
                `}
              >
                <div className="flex items-center gap-2">
                  {locked ? (
                    <Lock size={14} className="text-cult-text-dim flex-shrink-0" />
                  ) : (
                    <FileText size={14} className="text-cult-text-dim flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-mono text-sm truncate ${
                        locked ? "text-cult-text-dim" : "text-cult-text-bright"
                      }`}
                    >
                      {note.title}
                    </p>
                    <p className="font-mono text-[10px] text-cult-text-dim mt-0.5">
                      {note.date}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}

          {sortedNotes.length === 0 && (
            <div className="px-4 py-8 text-center text-xs font-mono text-cult-text-dim/50">
              暂无笔记
            </div>
          )}
        </div>
      </div>

      {/* ===== 右侧内容区域 ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        <AnimatePresence mode="wait">
          {selectedNote ? (
            <motion.div
              key={selectedNote.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1"
            >
              <NoteViewer
                note={selectedNote}
                isUnlocked={
                  !selectedNote.unlockCondition ||
                  unlockedItems.includes(selectedNote.unlockCondition)
                }
                onRevealRedacted={handleRevealRedacted}
                redactedRevealed={
                  selectedNoteId !== null && revealedRedacted.has(selectedNoteId)
                }
              />
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center"
            >
              <div className="text-center">
                <FileText
                  size={32}
                  className="text-cult-text-dim/30 mx-auto mb-3"
                />
                <p className="font-mono text-sm text-cult-text-dim/50">
                  选择一个备忘录
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
