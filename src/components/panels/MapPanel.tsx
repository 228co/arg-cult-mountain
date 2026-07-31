import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Navigation, Home, Tent, AlertTriangle, Skull } from "lucide-react";
import { mapLocations } from "@/data/mapLocations";
import type { MapLocation, LocationType } from "@/types/game";
import { useGameStore } from "@/store/useGameStore";

// ========== 坐标映射 ==========
const latMin = 30.51;
const latMax = 30.87;
const lngMin = 110.34;
const lngMax = 110.38;
const PAD = 50;

/** 将 GPS 坐标映射为 SVG viewBox 坐标 */
function toSVG(lat: number, lng: number): { x: number; y: number } {
  // 大学在武汉（lng > 112），远在山区以东 → 放到右下角边缘
  if (lng > 112) {
    return { x: 740, y: 420 };
  }
  const x = PAD + ((lng - lngMin) / (lngMax - lngMin)) * (800 - PAD * 2);
  const y = 500 - PAD - ((lat - latMin) / (latMax - latMin)) * (500 - PAD * 2);
  return { x, y };
}

// ========== 路线顺序 ==========
const routeOrder = [
  "loc_university",
  "loc_village",
  "loc_trailhead",
  "loc_camp",
  "loc_symbols",
  "loc_fire",
  "loc_last_seen",
  "loc_sanctuary",
];

// ========== 地点类型样式配置 ==========
const typeConfig: Record<LocationType, { icon: typeof MapPin; color: string; label: string; size: number }> = {
  start: { icon: Home, color: "#22c55e", label: "起点", size: 6 },
  camp: { icon: Tent, color: "#3b82f6", label: "营地", size: 7 },
  last_seen: { icon: AlertTriangle, color: "#ef4444", label: "最后出现", size: 8 },
  cult_site: { icon: MapPin, color: "#a855f7", label: "邪教地点", size: 7 },
  sanctuary: { icon: Skull, color: "#ef4444", label: "圣所", size: 8 },
};

// ========== 地形背景路径（模拟等高线地形） ==========
const terrainPaths = [
  "M0,200 Q100,160 200,220 T400,180 T600,230 T800,190 L800,500 L0,500 Z",
  "M0,280 Q150,240 250,300 T500,260 T800,310 L800,500 L0,500 Z",
  "M0,350 Q120,310 220,370 T450,330 T800,380 L800,500 L0,500 Z",
  "M0,420 Q180,380 300,440 T550,400 T800,450 L800,500 L0,500 Z",
];

// ========== 核心组件 ==========
export function MapPanel() {
  const unlockedItems = useGameStore((s) => s.unlockedItems);
  const viewItem = useGameStore((s) => s.viewItem);
  const discoverClue = useGameStore((s) => s.discoverClue);
  const checkAndUnlock = useGameStore((s) => s.checkAndUnlock);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // 过滤可见地点
  const visibleLocations = useMemo(
    () =>
      mapLocations.filter(
        (loc) => !loc.unlockCondition || unlockedItems.includes(loc.unlockCondition)
      ),
    [unlockedItems]
  );

  const visibleIds = useMemo(() => new Set(visibleLocations.map((l) => l.id)), [visibleLocations]);

  // 构建可见地点之间的路径
  const routePath = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    for (const id of routeOrder) {
      if (visibleIds.has(id)) {
        const loc = mapLocations.find((l) => l.id === id)!;
        points.push(toSVG(loc.lat, loc.lng));
      }
    }
    if (points.length < 2) return "";
    return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  }, [visibleIds]);

  // 当前选中的地点（悬停优先）
  const activeId = hoveredId || selectedId;
  const selectedLocation = useMemo(
    () => mapLocations.find((l) => l.id === activeId),
    [activeId]
  );

  const handleLocationClick = useCallback(
    (loc: MapLocation) => {
      setSelectedId((prev) => (prev === loc.id ? null : loc.id));
      viewItem(loc.id);

      // 点击特定地点发现相关线索
      if (loc.id === "loc_symbols") {
        discoverClue("clue_symbols");
      }
      if (loc.id === "loc_fire") {
        discoverClue("clue_fire_ritual");
      }
      if (loc.id === "loc_sanctuary") {
        discoverClue("clue_sanctuary_location");
      }

      checkAndUnlock();
    },
    [viewItem, discoverClue, checkAndUnlock]
  );

  const handleLocationHover = useCallback((id: string | null) => {
    setHoveredId(id);
  }, []);

  // 渲染地点标记
  const renderMarker = (loc: MapLocation) => {
    const { x, y } = toSVG(loc.lat, loc.lng);
    const cfg = typeConfig[loc.type];
    const isSelected = selectedId === loc.id;
    const isHovered = hoveredId === loc.id;
    const isActive = isSelected || isHovered;

    // last_seen 和 sanctuary 使用脉冲动画
    if (loc.type === "last_seen" || loc.type === "sanctuary") {
      return (
        <g key={loc.id}>
          {/* 脉冲波纹 */}
          <motion.circle
            cx={x}
            cy={y}
            r={cfg.size + 2}
            fill="none"
            stroke={cfg.color}
            strokeWidth={1.5}
            initial={{ opacity: 0.8, r: cfg.size + 2 }}
            animate={{ opacity: 0, r: cfg.size + 14 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.circle
            cx={x}
            cy={y}
            r={cfg.size + 2}
            fill="none"
            stroke={cfg.color}
            strokeWidth={1}
            initial={{ opacity: 0.6, r: cfg.size + 2 }}
            animate={{ opacity: 0, r: cfg.size + 8 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
          />

          {/* last_seen: 红色圆 + X */}
          {loc.type === "last_seen" && (
            <>
              <circle
                cx={x}
                cy={y}
                r={cfg.size}
                fill={cfg.color}
                fillOpacity={0.3}
                stroke={cfg.color}
                strokeWidth={2}
              />
              <line
                x1={x - 3.5}
                y1={y - 3.5}
                x2={x + 3.5}
                y2={y + 3.5}
                stroke={cfg.color}
                strokeWidth={2}
              />
              <line
                x1={x + 3.5}
                y1={y - 3.5}
                x2={x - 3.5}
                y2={y + 3.5}
                stroke={cfg.color}
                strokeWidth={2}
              />
            </>
          )}

          {/* sanctuary: 骷髅图标位置 */}
          {loc.type === "sanctuary" && (
            <circle
              cx={x}
              cy={y}
              r={cfg.size + 1}
              fill={cfg.color}
              fillOpacity={0.25}
              stroke={cfg.color}
              strokeWidth={2}
            />
          )}

          {/* 高亮外圈 */}
          {isActive && (
            <circle
              cx={x}
              cy={y}
              r={cfg.size + 5}
              fill="none"
              stroke={cfg.color}
              strokeWidth={1.5}
              strokeDasharray="3 2"
              opacity={0.8}
            />
          )}

          {/* 名称标签 */}
          <text
            x={x}
            y={y - cfg.size - 6}
            textAnchor="middle"
            className="font-mono select-none pointer-events-none"
            fill={isActive ? "#e8e8f0" : "#6a6a7a"}
            fontSize="10"
            fontWeight={isActive ? "bold" : "normal"}
          >
            {loc.name}
          </text>
        </g>
      );
    }

    // start: 绿色圆
    if (loc.type === "start") {
      return (
        <g key={loc.id}>
          <circle
            cx={x}
            cy={y}
            r={cfg.size}
            fill={cfg.color}
            fillOpacity={0.3}
            stroke={cfg.color}
            strokeWidth={2}
          />
          {isActive && (
            <circle
              cx={x}
              cy={y}
              r={cfg.size + 5}
              fill="none"
              stroke={cfg.color}
              strokeWidth={1.5}
              strokeDasharray="3 2"
              opacity={0.8}
            />
          )}
          <text
            x={x}
            y={y - cfg.size - 6}
            textAnchor="middle"
            className="font-mono select-none pointer-events-none"
            fill={isActive ? "#e8e8f0" : "#6a6a7a"}
            fontSize="10"
            fontWeight={isActive ? "bold" : "normal"}
          >
            {loc.name}
          </text>
        </g>
      );
    }

    // camp: 蓝色三角
    if (loc.type === "camp") {
      const s = cfg.size + 2;
      return (
        <g key={loc.id}>
          <polygon
            points={`${x},${y - s} ${x - s * 0.87},${y + s * 0.5} ${x + s * 0.87},${y + s * 0.5}`}
            fill={cfg.color}
            fillOpacity={0.3}
            stroke={cfg.color}
            strokeWidth={1.5}
          />
          {isActive && (
            <circle
              cx={x}
              cy={y}
              r={s + 5}
              fill="none"
              stroke={cfg.color}
              strokeWidth={1.5}
              strokeDasharray="3 2"
              opacity={0.8}
            />
          )}
          <text
            x={x}
            y={y - s - 6}
            textAnchor="middle"
            className="font-mono select-none pointer-events-none"
            fill={isActive ? "#e8e8f0" : "#6a6a7a"}
            fontSize="10"
            fontWeight={isActive ? "bold" : "normal"}
          >
            {loc.name}
          </text>
        </g>
      );
    }

    // cult_site: 紫色菱形
    if (loc.type === "cult_site") {
      const s = cfg.size + 2;
      return (
        <g key={loc.id}>
          <polygon
            points={`${x},${y - s} ${x + s},${y} ${x},${y + s} ${x - s},${y}`}
            fill={cfg.color}
            fillOpacity={0.25}
            stroke={cfg.color}
            strokeWidth={1.5}
          />
          {isActive && (
            <circle
              cx={x}
              cy={y}
              r={s + 4}
              fill="none"
              stroke={cfg.color}
              strokeWidth={1.5}
              strokeDasharray="3 2"
              opacity={0.8}
            />
          )}
          <text
            x={x}
            y={y - s - 6}
            textAnchor="middle"
            className="font-mono select-none pointer-events-none"
            fill={isActive ? "#e8e8f0" : "#6a6a7a"}
            fontSize="10"
            fontWeight={isActive ? "bold" : "normal"}
          >
            {loc.name}
          </text>
        </g>
      );
    }

    return null;
  };

  return (
    <div className="h-full flex flex-col bg-cult-bg">
      {/* ===== 标题栏 ===== */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-cult-border flex-shrink-0">
        <Navigation size={18} className="text-cult-gold" />
        <h2 className="font-mono text-lg text-cult-text-bright">地图</h2>
        <span className="font-mono text-xs text-cult-text-dim bg-cult-surface px-2 py-0.5 rounded border border-cult-border">
          {visibleLocations.length}/{mapLocations.length} 地点
        </span>
      </div>

      {/* ===== SVG 地图区域 ===== */}
      <div className="flex-1 relative overflow-hidden min-h-0">
        <svg
          viewBox="0 0 800 500"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* 背景 */}
          <rect x="0" y="0" width="800" height="500" fill="#0d1117" />

          {/* 地形等高线 */}
          {terrainPaths.map((d, i) => (
            <path
              key={`terrain-${i}`}
              d={d}
              fill={i === 0 ? "#1a3a1a" : i === 1 ? "#152515" : i === 2 ? "#102010" : "#0a1a0a"}
              stroke="#1e4620"
              strokeWidth={0.8}
              opacity={0.7}
            />
          ))}

          {/* 坐标网格（淡化） */}
          <g opacity={0.06}>
            {Array.from({ length: 9 }, (_, i) => (
              <line
                key={`grid-h-${i}`}
                x1={0}
                y1={i * 62.5}
                x2={800}
                y2={i * 62.5}
                stroke="#c8c8d0"
                strokeWidth={0.5}
              />
            ))}
            {Array.from({ length: 17 }, (_, i) => (
              <line
                key={`grid-v-${i}`}
                x1={i * 50}
                y1={0}
                x2={i * 50}
                y2={500}
                stroke="#c8c8d0"
                strokeWidth={0.5}
              />
            ))}
          </g>

          {/* 路线连接线（虚线，动画绘制） */}
          {routePath && (
            <motion.path
              d={routePath}
              fill="none"
              stroke="#9b870c"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.7 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          )}

          {/* 武汉→山区 的长距离虚线标记 */}
          {visibleIds.has("loc_university") && visibleIds.has("loc_village") && (
            <g opacity={0.5}>
              <motion.line
                x1={740}
                y1={420}
                x2={toSVG(30.843, 110.35).x}
                y2={toSVG(30.843, 110.35).y}
                stroke="#9b870c"
                strokeWidth={1}
                strokeDasharray="3 5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
              <text x={530} y={430} textAnchor="middle" fontSize="8" fill="#6a6a7a" className="font-mono">
                长途汽车 ~400km
              </text>
            </g>
          )}

          {/* 地点标记 */}
          <AnimatePresence mode="popLayout">
            {visibleLocations.map((loc) => (
              <motion.g
                key={loc.id}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                style={{ cursor: "pointer" }}
                onClick={() => handleLocationClick(loc)}
                onMouseEnter={() => handleLocationHover(loc.id)}
                onMouseLeave={() => handleLocationHover(null)}
              >
                {renderMarker(loc)}
              </motion.g>
            ))}
          </AnimatePresence>

          {/* 比例尺 */}
          <g transform="translate(40, 460)">
            <line x1={0} y1={0} x2={80} y2={0} stroke="#6a6a7a" strokeWidth={1} />
            <line x1={0} y1={-4} x2={0} y2={4} stroke="#6a6a7a" strokeWidth={1} />
            <line x1={40} y1={-2} x2={40} y2={2} stroke="#6a6a7a" strokeWidth={0.5} />
            <line x1={80} y1={-4} x2={80} y2={4} stroke="#6a6a7a" strokeWidth={1} />
            <text x={0} y={12} fontSize="8" fill="#6a6a7a" className="font-mono">0</text>
            <text x={70} y={12} fontSize="8" fill="#6a6a7a" className="font-mono" textAnchor="end">~5km</text>
          </g>
        </svg>

        {/* 大学"离图"提示 */}
        {visibleIds.has("loc_university") && (
          <div className="absolute bottom-3 right-3 bg-cult-surface/80 border border-cult-border rounded px-2 py-1">
            <span className="font-mono text-[10px] text-cult-text-dim">
              武汉 → 山区约 400km
            </span>
          </div>
        )}
      </div>

      {/* ===== 底部图例 & 详情面板 ===== */}
      <div className="flex-shrink-0 border-t border-cult-border bg-cult-surface/50">
        {/* 地点描述 */}
        <AnimatePresence mode="wait">
          {selectedLocation && (
            <motion.div
              key={selectedLocation.id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-cult-border">
                <div className="flex items-center gap-2 mb-1">
                  {(() => {
                    const cfg = typeConfig[selectedLocation.type];
                    const Icon = cfg.icon;
                    return (
                      <Icon
                        size={14}
                        style={{ color: cfg.color }}
                      />
                    );
                  })()}
                  <span className="font-mono text-sm text-cult-text-bright font-bold">
                    {selectedLocation.name}
                  </span>
                  <span
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded border"
                    style={{
                      color: typeConfig[selectedLocation.type].color,
                      borderColor: typeConfig[selectedLocation.type].color + "40",
                    }}
                  >
                    {typeConfig[selectedLocation.type].label}
                  </span>
                </div>
                <p className="font-mono text-xs text-cult-text-dim leading-relaxed">
                  {selectedLocation.description}
                </p>
                <div className="mt-1 font-mono text-[10px] text-cult-text-dim/60">
                  {selectedLocation.lat.toFixed(4)}°, {selectedLocation.lng.toFixed(4)}°
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 图例列表 */}
        <div className="px-4 py-2 flex items-center gap-3 overflow-x-auto">
          <span className="font-mono text-[10px] text-cult-text-dim flex-shrink-0">图例:</span>
          {visibleLocations.map((loc) => {
            const cfg = typeConfig[loc.type];
            const Icon = cfg.icon;
            const isActive = loc.id === activeId;
            return (
              <button
                key={loc.id}
                onClick={() => handleLocationClick(loc)}
                onMouseEnter={() => handleLocationHover(loc.id)}
                onMouseLeave={() => handleLocationHover(null)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-colors flex-shrink-0 font-mono text-xs ${
                  isActive
                    ? "border-cult-gold bg-cult-gold/10 text-cult-text-bright"
                    : "border-cult-border bg-transparent text-cult-text-dim hover:border-cult-text-dim"
                }`}
              >
                <Icon size={12} style={{ color: cfg.color }} />
                <span className="max-w-[100px] truncate">{loc.name}</span>
              </button>
            );
          })}

          {visibleLocations.length === 0 && (
            <span className="font-mono text-xs text-cult-text-dim italic">
              尚无已解锁地点
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
