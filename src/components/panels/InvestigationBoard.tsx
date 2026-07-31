import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Search, Network } from "lucide-react";
import { clues } from "@/data/clues";
import type { Clue } from "@/types/game";
import { useGameStore } from "@/store/useGameStore";
import { ClueNode } from "@/components/ui/ClueNode";
import { Modal } from "@/components/ui/Modal";

// ========== 节点预设坐标 ==========
const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  // 左侧：个人信息
  clue_last_msg: { x: 50, y: 50 },
  clue_prof_warning: { x: 50, y: 140 },
  clue_voice_last: { x: 50, y: 250 },
  clue_password: { x: 50, y: 340 },
  clue_final_note: { x: 50, y: 430 },

  // 中央：邪教信息
  clue_symbols: { x: 290, y: 60 },
  clue_cult_name: { x: 290, y: 155 },
  clue_cult_doc: { x: 290, y: 250 },
  clue_guide: { x: 290, y: 345 },

  // 右侧：地理位置
  clue_village: { x: 550, y: 130 },
  clue_sanctuary_loc: { x: 550, y: 250 },

  // 底部：仪式
  clue_fire_ritual: { x: 290, y: 450 },
};

// 归墟之眼中心节点
const EYE_POSITION = { x: 290, y: 545 };
const EYE_RELATED_CLUES = [
  "clue_sanctuary_loc",
  "clue_cult_doc",
  "clue_voice_last",
  "clue_final_note",
];

// 画布尺寸
const CANVAS_WIDTH = 780;
const CANVAS_HEIGHT = 630;

// 节点中心偏移（用于连线定位）
const NODE_CENTER_OFFSET_X = 42;
const NODE_CENTER_OFFSET_Y = 15;

// 来源类型
const SOURCE_TYPE_LABELS: Record<string, string> = {
  chat: "聊天记录",
  photo: "照片",
  note: "笔记",
  file: "文件",
  map: "地图",
};

const SOURCE_TYPE_ICONS: Record<string, string> = {
  chat: "💬",
  photo: "📷",
  note: "📝",
  file: "📁",
  map: "📍",
};

// 分类徽章样式
const CATEGORY_BADGES: Record<string, { label: string; className: string }> = {
  personal: {
    label: "个人信息",
    className: "border-cult-gold text-cult-gold",
  },
  cult_info: {
    label: "邪教信息",
    className: "border-cult-red text-cult-red",
  },
  location: {
    label: "地理位置",
    className: "border-blue-500/70 text-blue-400",
  },
  ritual: {
    label: "仪式",
    className: "border-purple-500/70 text-purple-400",
  },
};

export function InvestigationBoard() {
  const { discoveredClues, gamePhase } = useGameStore();
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);

  const isLocked = gamePhase === "intro" || gamePhase === "phase1";
  const showEye = gamePhase === "phase3" || gamePhase === "ending";

  // 线索查找表
  const clueMap = useMemo(() => {
    const map = new Map<string, Clue>();
    clues.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  // 已发现集合
  const discoveredSet = useMemo(
    () => new Set(discoveredClues),
    [discoveredClues],
  );

  // 当前选中的线索
  const selectedClue = useMemo(() => {
    if (!selectedClueId) return null;
    return clueMap.get(selectedClueId) ?? null;
  }, [selectedClueId, clueMap]);

  // 计算连线
  const connectionLines = useMemo(() => {
    const drawn = new Set<string>();

    const addLine = (
      fromId: string,
      toId: string,
      fromPos: { x: number; y: number },
      toPos: { x: number; y: number },
    ) => {
      const [a, b] = [fromId, toId].sort();
      const key = `${a}->${b}`;
      if (drawn.has(key)) return;
      drawn.add(key);
      return {
        key,
        x1: fromPos.x + NODE_CENTER_OFFSET_X,
        y1: fromPos.y + NODE_CENTER_OFFSET_Y,
        x2: toPos.x + NODE_CENTER_OFFSET_X,
        y2: toPos.y + NODE_CENTER_OFFSET_Y,
      };
    };

    const result: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }> = [];

    clues.forEach((clue) => {
      if (!discoveredSet.has(clue.id)) return;
      const fromPos = NODE_POSITIONS[clue.id];
      if (!fromPos) return;

      // 与其他已发现线索的连线
      clue.relatedClues.forEach((relatedId) => {
        if (!discoveredSet.has(relatedId)) return;
        const toPos = NODE_POSITIONS[relatedId];
        if (!toPos) return;
        const line = addLine(clue.id, relatedId, fromPos, toPos);
        if (line) result.push(line);
      });

      // 与归墟之眼的连线
      if (showEye && EYE_RELATED_CLUES.includes(clue.id)) {
        const line = addLine(clue.id, "eye", fromPos, EYE_POSITION);
        if (line) result.push(line);
      }
    });

    return result;
  }, [discoveredSet, showEye]);

  // 获取已发现的关联线索
  const getRelatedDiscovered = (clue: Clue): Clue[] => {
    return clue.relatedClues
      .filter((id) => discoveredSet.has(id))
      .map((id) => clueMap.get(id)!)
      .filter(Boolean);
  };

  // ===== 锁定状态 =====
  if (isLocked) {
    return (
      <div className="h-full flex items-center justify-center bg-cult-bg">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center px-8"
        >
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-20 h-20 rounded-full border-2 border-cult-border/50 flex items-center justify-center mx-auto mb-6"
          >
            <Lock size={32} className="text-cult-text-dim/40" />
          </motion.div>
          <p className="text-sm font-mono text-cult-text-dim/50">
            继续调查以解锁调查板
          </p>
          <p className="text-[10px] font-mono text-cult-text-dim/30 mt-2">
            发现足够线索后自动解锁
          </p>
        </motion.div>
      </div>
    );
  }

  // ===== 调查画布 =====
  return (
    <div className="h-full flex flex-col bg-cult-bg overflow-hidden">
      {/* 标题栏 */}
      <div className="px-4 py-3 border-b border-cult-border bg-cult-surface flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-sm font-mono text-cult-text-bright flex items-center gap-2">
            <Network size={15} className="text-cult-red-bright" />
            调查板
          </h2>
          <p className="text-[10px] font-mono text-cult-text-dim mt-0.5">
            线索连接图
          </p>
        </div>
        <div className="text-[10px] font-mono text-cult-text-dim">
          {discoveredClues.length} / {clues.length}
        </div>
      </div>

      {/* 画布可滚动区域 */}
      <div className="flex-1 overflow-auto">
        <div
          className="relative"
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            minWidth: CANVAS_WIDTH,
            minHeight: CANVAS_HEIGHT,
          }}
        >
          {/* 网格背景 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(rgba(30, 30, 46, 0.25) 1px, transparent 1px),
                linear-gradient(90deg, rgba(30, 30, 46, 0.25) 1px, transparent 1px)
              `,
              backgroundSize: "30px 30px",
            }}
          />

          {/* 分类区域标签 */}
          <div className="absolute inset-0 pointer-events-none select-none">
            <span
              className="absolute text-[9px] font-mono text-cult-gold/25 uppercase tracking-[0.15em]"
              style={{ left: 50, top: 26 }}
            >
              个人信息
            </span>
            <span
              className="absolute text-[9px] font-mono text-cult-red/25 uppercase tracking-[0.15em]"
              style={{ left: 290, top: 36 }}
            >
              邪教信息
            </span>
            <span
              className="absolute text-[9px] font-mono text-blue-400/25 uppercase tracking-[0.15em]"
              style={{ left: 550, top: 108 }}
            >
              地理位置
            </span>
            <span
              className="absolute text-[9px] font-mono text-purple-400/25 uppercase tracking-[0.15em]"
              style={{ left: 290, top: 426 }}
            >
              仪式
            </span>
          </div>

          {/* SVG 连线层 */}
          <svg
            className="absolute inset-0 pointer-events-none"
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
          >
            <AnimatePresence>
              {connectionLines.map((line) => (
                <motion.line
                  key={line.key}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#1e1e2e"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: 0.65, pathLength: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              ))}
            </AnimatePresence>
          </svg>

          {/* 线索节点 */}
          {clues.map((clue) => {
            const pos = NODE_POSITIONS[clue.id];
            if (!pos) return null;

            return (
              <ClueNode
                key={clue.id}
                clue={clue}
                x={pos.x}
                y={pos.y}
                isDiscovered={discoveredSet.has(clue.id)}
                isSelected={selectedClueId === clue.id}
                onClick={() => {
                  if (discoveredSet.has(clue.id)) {
                    setSelectedClueId(clue.id);
                  }
                }}
              />
            );
          })}

          {/* 归墟之眼 —— 仅 phase3 / ending 显示 */}
          <AnimatePresence>
            {showEye && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 180,
                  damping: 20,
                }}
                className="absolute"
                style={{
                  left: EYE_POSITION.x,
                  top: EYE_POSITION.y,
                }}
              >
                <div className="px-3 py-1.5 rounded-full border-2 border-cult-red-bright bg-cult-surface/95 font-mono text-xs text-cult-red-bright shadow-[0_0_18px_rgba(196,30,58,0.35)] animate-pulse-slow flex items-center gap-1.5 select-none">
                  <Search size={12} />
                  <span>归墟之眼</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ===== 线索详情弹窗 ===== */}
      <Modal
        isOpen={selectedClue !== null}
        onClose={() => setSelectedClueId(null)}
        title={selectedClue?.name}
      >
        {selectedClue && (
          <div className="space-y-4">
            {/* 描述 */}
            <p className="text-xs font-mono text-cult-text leading-relaxed">
              {selectedClue.description}
            </p>

            {/* 元信息 */}
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-cult-text-dim flex items-center gap-1">
                <span>{SOURCE_TYPE_ICONS[selectedClue.sourceType]}</span>
                <span>{SOURCE_TYPE_LABELS[selectedClue.sourceType]}</span>
              </span>

              {CATEGORY_BADGES[selectedClue.category] && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${CATEGORY_BADGES[selectedClue.category].className}`}
                >
                  {CATEGORY_BADGES[selectedClue.category].label}
                </span>
              )}
            </div>

            {/* 关联线索 */}
            {(() => {
              const related = getRelatedDiscovered(selectedClue);
              if (related.length === 0) return null;

              return (
                <div>
                  <p className="text-[10px] font-mono text-cult-text-dim mb-2 uppercase tracking-wider">
                    关联线索
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {related.map((rc) => (
                      <button
                        key={rc.id}
                        onClick={() => setSelectedClueId(rc.id)}
                        className="text-[11px] font-mono px-2.5 py-1 rounded border border-cult-border/50
                          text-cult-text-dim hover:text-cult-text-bright hover:border-cult-red/50
                          transition-colors bg-cult-bg/50 cursor-pointer"
                      >
                        {rc.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
}
