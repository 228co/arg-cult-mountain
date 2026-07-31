import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Phone, Mail, Clock, ChevronRight, ChevronLeft,
  Leaf, Coffee, Moon, Star, Lock, Key, Eye, EyeOff,
  CheckCircle, AlertTriangle, LogIn, Shield, RefreshCw, Menu, X,
  Newspaper, MessageCircle, Users, Hash, Globe, FileText,
  TerminalIcon, ExternalLink, Heart, Share2, Bookmark,
} from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import type { SearchResult, ResultType } from "@/types/game";

// ========== 茶馆配色 ==========
const TEA = {
  bg: "#faf6f0", card: "#f5efe5", headerBg: "#3d2b1f", headerText: "#e8d5b7",
  text: "#3d2b1f", textDim: "#8b7355", textMuted: "#b8a894",
  accent: "#8b2500", gold: "#c4a35a", green: "#5c8a49",
  border: "#d4c5b2", borderLight: "#e8dccf", red: "#c41e3a",
  footer: "#2d1f14", footerText: "#a09080",
};

const TEAS = [
  { name: "蒙顶甘露", desc: "蜀中仙茶，蒙顶山上采。味甘而清，如饮朝露。", season: "春", price: "¥198" },
  { name: "碧潭飘雪", desc: "茉莉花茶之冠，茶汤碧绿，花瓣如雪飘落。", season: "夏", price: "¥168" },
  { name: "武夷岩茶", desc: "岩骨花香，七泡有余香。大红袍之韵。", season: "秋", price: "¥368" },
  { name: "陈年普洱", desc: "老树陈料，三十年仓储存放。入口醇厚绵滑。", season: "冬", price: "¥588" },
  { name: "白毫银针", desc: "纯芽制成，满披白毫。清甜如泉，余韵悠长。", season: "春", price: "¥268" },
  { name: "凤凰单丛", desc: "潮州乌龙，蜜兰香型。一泡惊人，回甘持久。", season: "秋", price: "¥328" },
  { name: "正山小种", desc: "松烟熏制，桂圆汤色。红茶鼻祖，世界闻名。", season: "冬", price: "¥238" },
  { name: "安化黑茶", desc: "湖南安化，金花茂盛。菌香独特，越陈越香。", season: "全年", price: "¥188" },
  { name: "老茶砖", desc: "镇店之宝，百年老料压制。九蒸九晒，秘法制作。", season: "珍藏", price: "询价" },
];

// ========== 工具：渲染带可点击加粗的内容 ==========
function renderContent(content: string, onKeywordClick: (kw: string) => void): React.ReactNode[] {
  // 先把 **text** 替换为特殊标记
  const segments: Array<{ type: "text" | "bold" | "mono"; text: string }> = [];
  let remaining = content;
  const boldRegex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = boldRegex.exec(remaining)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", text: remaining.slice(lastIndex, match.index) });
    }
    segments.push({ type: "bold", text: match[1] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < remaining.length) {
    segments.push({ type: "text", text: remaining.slice(lastIndex) });
  }

  // 渲染每一段
  return segments.map((seg, i) => {
    // 拆分换行
    const lines = seg.text.split("\n");
    return lines.map((line, j) => {
      const key = `${i}-${j}`;
      if (j < lines.length - 1) {
        // 非最后一行，后面加 <br/>
        return (
          <span key={key}>
            {seg.type === "bold" ? (
              <BoldKeyword keyword={line} onClick={onKeywordClick} />
            ) : (
              <RenderLine line={line} onKeywordClick={onKeywordClick} />
            )}
            <br />
          </span>
        );
      }
      return seg.type === "bold" ? (
        <BoldKeyword key={key} keyword={seg.text} onClick={onKeywordClick} />
      ) : (
        <RenderLine key={key} line={line} onKeywordClick={onKeywordClick} />
      );
    });
  }).flat();
}

function BoldKeyword({ keyword, onClick }: { keyword: string; onClick: (k: string) => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(keyword); }}
      className="font-bold cursor-pointer border-b border-dashed transition-colors hover:opacity-80 inline"
      style={{ color: "#c41e3a", borderColor: "rgba(196,30,58,0.3)" }}
      title={`搜索"${keyword}"`}>
      {keyword}
    </button>
  );
}

function RenderLine({ line, onKeywordClick }: { line: string; onKeywordClick: (k: string) => void }) {
  if (line.startsWith("## ")) {
    return <h3 className="text-lg font-bold mt-6 mb-2" style={{ fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{line.slice(3)}</h3>;
  }
  if (line.startsWith("# ")) {
    return <h2 className="text-xl font-bold mt-6 mb-2" style={{ fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{line.slice(2)}</h2>;
  }
  if (line.match(/^---+$/)) return <hr className="my-3" style={{ borderColor: "#d4c5b2" }} />;
  return <span>{line}</span>;
}

// ========== 开场动画 ==========
function IntroOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [phase, setPhase] = useState<"loading" | "info" | "ready">("loading");
  const [typedText, setTypedText] = useState("");
  const fullText = "正在恢复设备数据……\n数据源：[苏静] 手机存储\n加密状态：已破解\n恢复进度：100%";

  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (i < fullText.length) { setTypedText(fullText.slice(0, i + 1)); i++; }
      else { clearInterval(t); setTimeout(() => setPhase("info"), 1500); }
    }, 35);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (phase === "info") { const t = setTimeout(() => setPhase("ready"), 4000); return () => clearTimeout(t); }
  }, [phase]);

  return (
    <motion.div className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at center, #1a0a0a 0%, #000 70%)" }}
      exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="font-mono text-sm max-w-lg px-8" style={{ color: "#a09080" }}>
            <div className="mb-4 text-xs" style={{ color: "#706050" }}>[系统日志] DATA_RECOVERY_TOOL v3.7.2</div>
            <div className="whitespace-pre-wrap leading-relaxed" style={{ color: "#c8c0b0" }}>{typedText}<span className="cursor-blink" /></div>
            <div className="mt-3 h-1 rounded overflow-hidden" style={{ background: "#2a1a1a" }}>
              <motion.div className="h-full" style={{ background: "#c41e3a" }}
                initial={{ width: "0%" }} animate={{ width: typedText.length >= fullText.length ? "100%" : `${(typedText.length / fullText.length) * 100}%` }} />
            </div>
          </motion.div>
        )}
        {phase === "info" && (
          <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center max-w-lg px-8">
            <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="mb-6">
              <span className="inline-block px-4 py-1.5 text-xs border rounded-full" style={{ color: "#c41e3a", borderColor: "rgba(196,30,58,0.4)", fontFamily: "monospace" }}>案件编号：CD-2024-1018</span>
            </motion.div>
            <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}
              className="text-lg mb-2" style={{ color: "#e8d5b7", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>苏静</motion.p>
            <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1 }}
              className="text-sm mb-3" style={{ color: "#b8a894" }}>21岁 · 四川大学民俗学专业</motion.p>
            <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.5 }}
              className="text-sm mb-2" style={{ color: "#8b7355" }}>最后出现：宽窄巷子附近 · 2024年10月15日</motion.p>
            <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 2.0 }}
              className="text-xs mt-6 leading-relaxed" style={{ color: "#706050" }}>
              失踪已超过72小时。她的手机中留下了大量调查笔记。<br />所有线索都指向宽窄巷子深处一家叫雾隐茶馆的地方。
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }} className="mt-8">
              <p className="text-xs mb-4" style={{ color: "rgba(196,30,58,0.6)" }}>或许可以先看看这家茶馆的网站。</p>
            </motion.div>
          </motion.div>
        )}
        {phase === "ready" && (
          <motion.div key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <motion.button initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
              onClick={onDismiss}
              className="px-8 py-3 text-sm border transition-all hover:scale-105"
              style={{ color: "#e8d5b7", borderColor: "rgba(196,30,58,0.5)", background: "rgba(139,0,0,0.15)", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>
              进入雾隐茶馆官网
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========== 结局画面 ==========
function EndingOverlay({ endingType, onReset }: { endingType: "good" | "bad"; onReset: () => void }) {
  const isGood = endingType === "good";
  return (
    <motion.div className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: isGood ? "radial-gradient(ellipse at center, rgba(20,50,20,0.7) 0%, rgba(0,0,0,0.95) 70%)" : "radial-gradient(ellipse at center, rgba(50,10,10,0.7) 0%, rgba(0,0,0,0.95) 70%)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }}>
      <motion.div className="text-center max-w-lg px-8 relative z-[201]"
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8, duration: 1.2 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: "spring" }} className="mb-6">
          {isGood ? <CheckCircle className="w-16 h-16 mx-auto text-green-500" /> : <AlertTriangle className="w-16 h-16 mx-auto" style={{ color: "#c41e3a" }} />}
        </motion.div>
        <motion.h2 className="text-2xl mb-4" style={{ color: isGood ? "#4ade80" : "#c41e3a", fontFamily: '"Noto Serif SC", "SimSun", serif' }}
          initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.6 }}>
          {isGood ? "调查结束 — 归途" : "调查结束 — 第49号茶客"}
        </motion.h2>
        <motion.p className="text-sm leading-relaxed mb-4" style={{ color: "#c8c0b0" }}
          initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 2.0 }}>
          {isGood ? "所有失踪者已被找回。苏静在医院苏醒。九筒会主要成员归案。" : "你已被邀请入局。牌桌上又多了一位茶客。"}
        </motion.p>
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }}
          onClick={onReset} className="px-6 py-2 text-sm border transition-all flex items-center gap-2 mx-auto"
          style={{ color: isGood ? "#4ade80" : "#c41e3a", borderColor: isGood ? "rgba(74,222,128,0.4)" : "rgba(196,30,58,0.4)", background: "rgba(0,0,0,0.3)" }}>
          <RefreshCw className="w-4 h-4" /> 重新开始
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ========== 各类型搜索结果独立页面 ==========

/** 线索按钮 —— 搜索相关关键词 */
function ClueBar({ clues, onKeywordClick }: { clues: Array<{ text: string; nextKeyword: string; hidden: boolean }>; onKeywordClick: (k: string) => void }) {
  const visible = clues.filter(c => !c.hidden);
  if (visible.length === 0) return null;
  return (
    <div className="mt-6 pt-4 flex flex-wrap gap-2" style={{ borderTop: "1px solid #e0d5c5" }}>
      <span style={{ fontSize: 11, color: "#b8a894" }}>提示：文章中加粗的红字可以点击搜索</span>
    </div>
  );
}

// --- 新闻 ---
function NewsResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#f8f6f2" }}>
      {/* 新闻网站顶栏 */}
      <div style={{ background: "#fff", borderBottom: "3px solid #c41e3a" }}>
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} style={{ color: "#666" }}><ChevronLeft className="w-5 h-5" /></button>
            <div>
              <h1 className="text-xl font-bold tracking-wide" style={{ color: "#c41e3a", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>锦城晚报</h1>
              <p className="text-xs" style={{ color: "#999" }}>成都人的本地新闻</p>
            </div>
          </div>
          <div className="flex gap-4 text-xs" style={{ color: "#999" }}>
            <span>要闻</span><span>社会</span><span>民生</span><span style={{ color: "#c41e3a", borderBottom: "2px solid #c41e3a" }}>深度</span>
          </div>
        </div>
      </div>

      {/* 新闻文章 */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-4">
          <span className="text-xs px-2 py-0.5" style={{ background: "#c41e3a", color: "#fff", borderRadius: 2 }}>深度报道</span>
          {result.meta && <span className="text-xs ml-3" style={{ color: "#999" }}>{result.meta}</span>}
        </div>
        <h1 className="text-2xl font-bold mb-6 leading-snug" style={{ color: "#1a1a1a", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>
          {result.title}
        </h1>
        <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: "1px solid #eee" }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#c41e3a", color: "#fff", fontSize: 12 }}>记</div>
          <div><p className="text-sm font-medium" style={{ color: "#333" }}>本报记者</p><p className="text-xs" style={{ color: "#999" }}>锦城晚报深度报道组</p></div>
        </div>
        <div className="text-base leading-loose" style={{ color: "#333", fontFamily: '"Noto Serif SC", "SimSun", "serif"' }}>
          {renderContent(result.content, onSearch)}
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 网页 ---
function WebpageResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#f5f5f5" }}>
      {/* 浏览器栏 */}
      <div className="sticky top-0 z-10" style={{ background: "#fff", borderBottom: "1px solid #ddd" }}>
        <div className="max-w-4xl mx-auto px-3 py-2 flex items-center gap-2">
          <button onClick={onBack} style={{ color: "#666" }}><ChevronLeft className="w-4 h-4" /></button>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f56" }} />
            <div className="w-3 h-3 rounded-full" style={{ background: "#ffbd2e" }} />
            <div className="w-3 h-3 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <div className="flex-1 mx-2 px-3 py-1 rounded-full text-xs flex items-center gap-1" style={{ background: "#f0f0f0", color: "#666" }}>
            <Globe className="w-3 h-3" /> {result.meta || result.keyword}
          </div>
        </div>
      </div>

      {/* 网页内容 */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 32 }}>
          {result.title && <h1 className="text-xl font-bold mb-4" style={{ color: "#1a1a1a", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{result.title}</h1>}
          <div className="text-sm leading-loose" style={{ color: "#444", fontFamily: '"Noto Serif SC", "SimSun", "serif"' }}>
            {renderContent(result.content, onSearch)}
          </div>
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 论坛 ---
function ForumResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#e8ecf0" }}>
      {/* 论坛顶部 */}
      <div style={{ background: "#1a2634", color: "#fff" }}>
        <div className="max-w-4xl mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} style={{ color: "#8a9ba8" }}><ChevronLeft className="w-4 h-4" /></button>
            <span className="font-bold text-sm">成都本地论坛</span>
          </div>
          <div className="flex gap-3 text-xs" style={{ color: "#8a9ba8" }}>
            <span>首页</span><span>版块</span><span style={{ color: "#fff" }}>热帖</span>
          </div>
        </div>
      </div>

      {/* 论坛帖子 */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div style={{ background: "#fff", borderRadius: 4, overflow: "hidden" }}>
          {/* 帖子标题 */}
          <div className="px-5 pt-5 pb-3 flex items-start gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#4a90d9", color: "#fff", fontSize: 14, fontWeight: "bold" }}>楼</div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold mb-1" style={{ color: "#1a1a1a" }}>{result.title}</h1>
              <div className="flex items-center gap-3 text-xs" style={{ color: "#999" }}>
                <span>楼主</span>
                <span>·</span>
                <span>{result.meta || "发布于今天"}</span>
                <span>·</span>
                <span>阅读 3.2k</span>
                <span>·</span>
                <span>回复 36</span>
              </div>
            </div>
          </div>

          {/* 主楼内容 */}
          <div className="px-5 pb-5 text-sm leading-loose" style={{ color: "#333", fontFamily: '"Noto Serif SC", "SimSun", "serif"' }}>
            {renderContent(result.content, onSearch)}
          </div>

          {/* 模拟回帖 */}
          <div style={{ borderTop: "1px solid #eee", background: "#fafafa" }}>
            {[1, 2].map(i => (
              <div key={i} className="px-5 py-3 flex gap-3 text-sm" style={{ borderBottom: "1px solid #f0f0f0" }}>
                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs" style={{ background: "#e0e0e0", color: "#666" }}>
                  {String.fromCharCode(64 + i)}
                </div>
                <div>
                  <span className="text-xs" style={{ color: "#999" }}>网友 #{i} · {i}小时前</span>
                  <p className="mt-1" style={{ color: "#555" }}>{["我也听说了这家茶馆，感觉很神秘啊……","那边晚上确实不太对劲，我都不敢一个人去。"][i - 1]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 社交/小红书 ---
function SocialResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#f5f5f5" }}>
      {/* 小红书风格顶部 */}
      <div style={{ background: "#fff", borderBottom: "1px solid #eee" }}>
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={onBack}><ChevronLeft className="w-5 h-5" style={{ color: "#333" }} /></button>
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs" style={{ background: "#f5f5f5", color: "#999" }}>
            <Search className="w-3 h-3" /> 搜索：{result.keyword}
          </div>
          <Share2 className="w-5 h-5" style={{ color: "#333" }} />
        </div>
      </div>

      {/* 小红书内容 */}
      <div className="max-w-xl mx-auto px-4 py-4">
        <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden" }}>
          {/* 用户信息 */}
          <div className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #ff6b6b, #ee5a24)" }}>
              <Hash className="w-5 h-5" style={{ color: "#fff" }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold" style={{ color: "#333" }}>{result.meta || "小红书用户"}</p>
              <p className="text-xs" style={{ color: "#999" }}>关注 · 笔记</p>
            </div>
            <button className="px-3 py-1 text-xs rounded-full" style={{ border: "1px solid #ff2442", color: "#ff2442" }}>+ 关注</button>
          </div>

          {/* 笔记标题 */}
          {result.title && <div className="px-4 pb-2">
            <h2 className="text-base font-bold" style={{ color: "#333" }}>{result.title}</h2>
          </div>}

          {/* 笔记内容 */}
          <div className="px-4 pb-4 text-sm leading-loose" style={{ color: "#333", fontFamily: '"Noto Serif SC", "SimSun", "serif"' }}>
            {renderContent(result.content, onSearch)}
          </div>

          {/* 互动栏 */}
          <div className="px-4 py-3 flex items-center gap-6 text-xs" style={{ color: "#999", borderTop: "1px solid #f5f5f5" }}>
            <span className="flex items-center gap-1"><Heart className="w-4 h-4" /> 1.2k</span>
            <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" /> 89</span>
            <span className="flex items-center gap-1"><Bookmark className="w-4 h-4" /> 收藏</span>
          </div>
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 聊天 ---
function ChatResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full flex flex-col" style={{ background: "#ededed" }}>
      {/* 聊天顶栏 */}
      <div style={{ background: "#ededed", borderBottom: "1px solid #d9d9d9" }}>
        <div className="max-w-lg mx-auto px-4 py-2 flex items-center gap-3">
          <button onClick={onBack}><ChevronLeft className="w-5 h-5" style={{ color: "#333" }} /></button>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs" style={{ background: "#07c160", color: "#fff" }}>苏</div>
          <div>
            <p className="text-sm font-medium" style={{ color: "#333" }}>{result.title || "聊天记录"}</p>
            <p className="text-xs" style={{ color: "#999" }}>{result.meta || "最后一条语音"}</p>
          </div>
        </div>
      </div>

      {/* 聊天内容 */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-4">
        <div className="flex items-center justify-center mb-4">
          <span className="text-xs px-2 py-0.5 rounded" style={{ background: "#d9d9d9", color: "#999" }}>{result.meta || "2024-10-15 22:47"}</span>
        </div>

        <div className="flex gap-2 justify-start mb-3">
          <div className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs" style={{ background: "#07c160", color: "#fff" }}>苏</div>
          <div className="max-w-[75%] px-3 py-2 rounded-lg text-sm leading-relaxed" style={{ background: "#fff", color: "#333", borderTopLeftRadius: 2 }}>
            {renderContent(result.content, onSearch)}
          </div>
        </div>

        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 文档 ---
function DocumentResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#e8e4dd" }}>
      {/* 文档顶部 */}
      <div style={{ background: "#fff", borderBottom: "1px solid #ddd" }}>
        <div className="max-w-4xl mx-auto px-4 py-2 flex items-center gap-3">
          <button onClick={onBack}><ChevronLeft className="w-4 h-4" style={{ color: "#666" }} /></button>
          <FileText className="w-4 h-4" style={{ color: "#c41e3a" }} />
          <span className="text-sm font-medium" style={{ color: "#333" }}>{result.meta || "文档"}</span>
        </div>
      </div>

      {/* 文档内容 - 纸张风格 */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="p-8 shadow-lg" style={{ background: "#fffef9", border: "1px solid #e0d8c8", minHeight: "60vh" }}>
          {/* 官方文件头 */}
          {result.title && (
            <div className="text-center mb-8 pb-6" style={{ borderBottom: "2px solid #c41e3a" }}>
              <h1 className="text-xl font-bold mb-2" style={{ color: "#c41e3a", fontFamily: '"Noto Serif SC", "SimSun", serif' }}>
                {result.title}
              </h1>
              {result.meta && <p className="text-xs" style={{ color: "#999" }}>{result.meta}</p>}
            </div>
          )}

          <div className="text-sm leading-loose" style={{ color: "#333", fontFamily: '"Noto Serif SC", "SimSun", "serif"' }}>
            {renderContent(result.content, onSearch)}
          </div>

          {/* 模拟印章 */}
          <div className="flex justify-end mt-12">
            <div className="w-20 h-20 rounded-full flex items-center justify-center opacity-30" style={{ border: "3px solid #c41e3a", transform: "rotate(-15deg)" }}>
              <span className="text-xs font-bold" style={{ color: "#c41e3a" }}>归档</span>
            </div>
          </div>
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 管理后台 ---
function AdminResultPage({ result, isLoggedIn, onKeywordClick, onBack, onSearch, onLogin }: {
  result: SearchResult; isLoggedIn: boolean; onKeywordClick: (k: string) => void;
  onBack: () => void; onSearch: (k: string) => void;
  onLogin: (u: string, p: string) => void;
}) {
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  if (!isLoggedIn) {
    return (
      <div className="min-h-full flex items-center justify-center" style={{ background: "#1a1a2e" }}>
        <div className="text-center p-12 max-w-sm" style={{ background: "#16213e", borderRadius: 16, border: "1px solid #0f3460" }}>
          <Shield className="w-12 h-12 mx-auto mb-4" style={{ color: "#e94560" }} />
          <h2 className="text-lg font-bold mb-2" style={{ color: "#fff" }}>{result.title}</h2>
          <p className="text-xs mb-6" style={{ color: "#666" }}>需要管理员账号登录</p>

          <div className="text-xs mb-6 text-left leading-relaxed" style={{ color: "#888" }}>
            {result.content.split("\n").map((l, i) => <p key={i} className="my-0.5">{l}</p>)}
          </div>

          <div className="space-y-3">
            <input type="text" value={loginUser} onChange={(e) => setLoginUser(e.target.value)}
              placeholder="用户名" className="w-full px-3 py-2 text-sm rounded border focus:outline-none"
              style={{ background: "#0f3460", borderColor: "#1a1a4e", color: "#fff" }} />
            <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loginUser && loginPass && onLogin(loginUser, loginPass)}
              placeholder="密码" className="w-full px-3 py-2 text-sm rounded border focus:outline-none"
              style={{ background: "#0f3460", borderColor: "#1a1a4e", color: "#fff" }} />
            <button onClick={() => loginUser && loginPass && onLogin(loginUser, loginPass)}
              disabled={!loginUser || !loginPass}
              className="w-full py-2 text-sm rounded font-bold transition-colors disabled:opacity-30"
              style={{ background: "#e94560", color: "#fff" }}>
              <LogIn className="w-4 h-4 inline mr-1" /> 登录
            </button>
          </div>

          <button onClick={onBack} className="mt-4 text-xs" style={{ color: "#666" }}>← 返回</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex" style={{ background: "#0a0a1a" }}>
      {/* 侧栏 */}
      <div className="w-48 shrink-0 p-4" style={{ background: "#0d0d24", borderRight: "1px solid #1a1a3e" }}>
        <div className="mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5" style={{ color: "#e94560" }} />
          <span className="text-sm font-bold" style={{ color: "#fff" }}>管理后台</span>
        </div>
        <nav className="space-y-1 text-xs" style={{ color: "#666" }}>
          {["仪表盘", "茶客管理", "牌局排期", "茶砖仓库", "系统日志"].map((item, i) => (
            <div key={item} className="px-3 py-1.5 rounded cursor-pointer" style={{ background: i === 2 ? "rgba(233,69,96,0.1)" : "transparent", color: i === 2 ? "#e94560" : "#666" }}>
              {item}
            </div>
          ))}
        </nav>
      </div>

      {/* 主内容 */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} style={{ color: "#666" }}><ChevronLeft className="w-4 h-4" /></button>
          <h2 className="text-lg font-bold" style={{ color: "#fff" }}>{result.title}</h2>
        </div>
        <div className="text-sm leading-loose whitespace-pre-wrap" style={{ color: "#ccc", fontFamily: "monospace" }}>
          {result.content.split("\n").map((l, i) => <p key={i} className="my-0.5">{l}</p>)}
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 里网站 ---
function DeepWebResultPage({ result, isLoggedIn, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; isLoggedIn: boolean; onKeywordClick: (k: string) => void;
  onBack: () => void; onSearch: (k: string) => void;
}) {
  if (!isLoggedIn && result.requiresLogin) {
    return (
      <div className="min-h-full flex items-center justify-center" style={{ background: "#000" }}>
        <div className="text-center p-12">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(255,0,0,0.1)", border: "1px solid rgba(255,0,0,0.2)" }}>
            <EyeOff className="w-8 h-8" style={{ color: "#f44" }} />
          </div>
          <h2 className="text-lg mb-2" style={{ color: "#f44" }}>访问受限</h2>
          <p className="text-sm mb-1" style={{ color: "#666" }}>请先登录管理后台</p>
          <p className="text-xs" style={{ color: "#444" }}>搜索"wuyintea 后台"找到管理入口</p>
          <button onClick={onBack} className="mt-4 text-xs" style={{ color: "#666" }}>← 返回</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full" style={{ background: "#000" }}>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} style={{ color: "#666" }}><ChevronLeft className="w-4 h-4" /></button>
          <div className="flex items-center gap-2" style={{ color: "#f44" }}>
            <Eye className="w-4 h-4" />
            <span className="text-xs tracking-widest">DEEP WEB ACCESS</span>
          </div>
          {result.meta && <span className="text-xs" style={{ color: "#444" }}>{result.meta}</span>}
        </div>
        <div className="p-6 text-sm leading-loose whitespace-pre-wrap font-mono"
          style={{ background: "#0a0a0a", border: "1px solid #1a1a1a", color: "#c44", borderRadius: 4 }}>
          {result.content.split("\n").map((l, i) => <p key={i} className="my-0.5">{l}</p>)}
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 终端 ---
function TerminalResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  return (
    <div className="min-h-full" style={{ background: "#0c0c0c" }}>
      <div className="max-w-3xl mx-auto">
        {/* 终端标题栏 */}
        <div className="flex items-center gap-2 px-4 py-2" style={{ background: "#1a1a1a", borderBottom: "1px solid #333" }}>
          <button onClick={onBack} style={{ color: "#666" }}><ChevronLeft className="w-3.5 h-3.5" /></button>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f56" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ffbd2e" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <span className="text-xs ml-2" style={{ color: "#555" }}>terminal — {result.meta || "system"}</span>
        </div>
        {/* 终端内容 */}
        <div className="p-6 text-sm leading-relaxed whitespace-pre-wrap font-mono" style={{ color: "#0f0" }}>
          {result.content}
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6">
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 完整报告 ---
function FullReportResultPage({ result, onKeywordClick, onBack, onSearch }: {
  result: SearchResult; onKeywordClick: (k: string) => void; onBack: () => void; onSearch: (k: string) => void;
}) {
  const isGood = result.keyword === "曝光";
  return (
    <div className="min-h-full flex items-center justify-center" style={{ background: isGood ? "#0a1a0a" : "#1a0a0a" }}>
      <div className="max-w-lg px-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.3 }} className="mb-6">
          {isGood ? (
            <CheckCircle className="w-16 h-16 mx-auto" style={{ color: "#4ade80" }} />
          ) : (
            <AlertTriangle className="w-16 h-16 mx-auto" style={{ color: "#c41e3a" }} />
          )}
        </motion.div>
        <div className="text-sm leading-loose whitespace-pre-wrap" style={{ color: isGood ? "#8a8" : "#a88" }}>
          {result.content.split("\n").map((l, i) => <p key={i} className="my-1">{l}</p>)}
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 加密文件 ---
function EncryptedResultPage({ result, isDecrypted, onKeywordClick, onBack, onSearch, onDecrypt }: {
  result: SearchResult; isDecrypted: boolean; onKeywordClick: (k: string) => void;
  onBack: () => void; onSearch: (k: string) => void;
  onDecrypt: (pw: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  if (!isDecrypted) {
    return (
      <div className="min-h-full flex items-center justify-center" style={{ background: "#faf6f0" }}>
        <div className="text-center p-12 max-w-sm">
          <Lock className="w-12 h-12 mx-auto mb-4" style={{ color: "#c41e3a" }} />
          <h2 className="text-lg font-bold mb-2" style={{ color: "#3d2b1f" }}>{result.title}</h2>
          <div className="text-sm mb-6 leading-relaxed" style={{ color: "#8b7355" }}>
            {result.content.split("\n").map((l, i) => <p key={i} className="my-1">{l}</p>)}
          </div>
          <div className="flex items-center gap-2 max-w-xs mx-auto">
            <div className="relative flex-1">
              <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && password && onDecrypt(password)}
                placeholder="输入密码……" autoFocus
                className="w-full px-3 py-2 text-sm border rounded focus:outline-none"
                style={{ background: "#fff", borderColor: "#d4c5b2", color: "#3d2b1f" }} />
              <button onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2" style={{ color: "#8b7355" }}>
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button onClick={() => password && onDecrypt(password)} disabled={!password}
              className="px-4 py-2 text-sm border rounded flex items-center gap-1 shrink-0 disabled:opacity-30"
              style={{ color: "#c41e3a", borderColor: "#c41e3a" }}>
              <Key className="w-3.5 h-3.5" /> 解密
            </button>
          </div>
          <button onClick={onBack} className="mt-6 text-xs" style={{ color: "#8b7355" }}>← 返回</button>
        </div>
      </div>
    );
  }

  // 解密后内容
  return (
    <div className="min-h-full" style={{ background: "#faf6f0" }}>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack}><ChevronLeft className="w-4 h-4" style={{ color: "#8b7355" }} /></button>
          <CheckCircle className="w-4 h-4" style={{ color: "#5c8a49" }} />
          <span className="text-sm" style={{ color: "#5c8a49" }}>已解密</span>
        </div>
        <div className="p-8 shadow-lg" style={{ background: "#fffef9", border: "1px solid #e0d8c8" }}>
          <h1 className="text-xl font-bold mb-6 text-center" style={{ color: "#c41e3a" }}>{result.title}</h1>
          <div className="text-sm leading-loose" style={{ color: "#333" }}>
            {renderContent(result.content, onSearch)}
          </div>
        </div>
        <ClueBar clues={result.clues} onKeywordClick={onSearch} />
      </div>
    </div>
  );
}

// --- 结果分发 ---
function ResultPageRouter({
  result, isDecrypted, isAdminLoggedIn,
  onDecrypt, onLogin, onBack, onSearch,
}: {
  result: SearchResult; isDecrypted: boolean; isAdminLoggedIn: boolean;
  onDecrypt: (pw: string) => void; onLogin: (u: string, p: string) => void;
  onBack: () => void; onSearch: (k: string) => void;
}) {
  const dummy = (k: string) => {};

  switch (result.type) {
    case "news": return <NewsResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "webpage": return <WebpageResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "forum": return <ForumResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "social": return <SocialResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "chat": return <ChatResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "document": return <DocumentResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "admin": return <AdminResultPage result={result} isLoggedIn={isAdminLoggedIn} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} onLogin={onLogin} />;
    case "deep_web": return <DeepWebResultPage result={result} isLoggedIn={isAdminLoggedIn} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "terminal": return <TerminalResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "full_report": return <FullReportResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
    case "encrypted": return <EncryptedResultPage result={result} isDecrypted={isDecrypted} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} onDecrypt={onDecrypt} />;
    default:
      return <WebpageResultPage result={result} onKeywordClick={dummy} onBack={onBack} onSearch={onSearch} />;
  }
}

// ========== 茶馆网站页面（保持不变） ==========
function HomePage({ onSearch }: { onSearch: (k: string) => void }) {
  return (
    <div>
      <div className="relative overflow-hidden mb-12" style={{ background: `linear-gradient(135deg, ${TEA.headerBg} 0%, #5a3a2e 50%, ${TEA.headerBg} 100%)` }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)" }} />
        <div className="max-w-4xl mx-auto px-6 py-20 text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <p className="text-sm tracking-[0.3em] mb-4" style={{ color: TEA.gold, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>
              —— 宽窄巷子 · 隐于市 ——
            </p>
            <h1 className="text-5xl mb-4 tracking-wide" style={{ color: TEA.headerText, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>雾隐茶馆</h1>
            <p className="text-lg mb-8" style={{ color: "#c8a882" }}>茶有道，九为极</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl mb-2" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>精选茶品</h2>
          <p className="text-sm" style={{ color: TEA.textDim }}>每日限九位客人，每泡由茶艺师亲制</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEAS.slice(0, 3).map((tea, i) => (
            <motion.div key={tea.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}
              className="p-6 rounded-lg border" style={{ background: TEA.card, borderColor: TEA.border }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{tea.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded" style={{ color: TEA.green, background: "rgba(92,138,73,0.1)" }}>{tea.season}</span>
              </div>
              <p className="text-sm mb-3 leading-relaxed" style={{ color: TEA.textDim }}>{tea.desc}</p>
              <p className="text-sm" style={{ color: TEA.accent }}>{tea.price}</p>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-6"><button onClick={() => onSearch("查看全部茶品")} className="text-sm inline-flex items-center gap-1" style={{ color: TEA.accent }}>查看全部 9 款茶品 <ChevronRight className="w-4 h-4" /></button></div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Moon, title: "深夜开放", desc: "黄昏开门，天明闭户。成都唯一深夜营业的老茶馆。" },
            { icon: Coffee, title: "九款茶品", desc: "精选九款中国名茶，每一款都由茶艺师精心冲泡。" },
            { icon: Coffee, title: "九把老壶", desc: "馆藏九把百年紫砂壶，每把皆有来历。" },
          ].map((item, i) => (
            <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }} className="text-center p-6">
              <item.icon className="w-8 h-8 mx-auto mb-4" style={{ color: TEA.accent }} />
              <h3 className="text-lg mb-2" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{item.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: TEA.textDim }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="py-12" style={{ background: TEA.card }}>
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl mb-8 text-center" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>茶客说</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { text: "藏得很深的一家店。找到了就有福了。", name: "茶客 #03" },
              { text: "老板人超好，九把紫砂壶每一把都不一样。", name: "茶客 #17" },
              { text: "必须预约！每天只接待九个人，很难约到。", name: "茶客 #22" },
              { text: "第一次来就被震撼了……好像来过很多次一样。", name: "茶客 #31" },
            ].map((r, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                className="p-5 rounded-lg border" style={{ background: TEA.bg, borderColor: TEA.border }}>
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="w-4 h-4" style={{ color: TEA.gold, fill: TEA.gold }} />)}
                </div>
                <p className="text-sm mb-3 leading-relaxed" style={{ color: TEA.text }}>"{r.text}"</p>
                <p className="text-xs" style={{ color: TEA.textDim }}>—— {r.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TeaMenuPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12"><h1 className="text-3xl mb-3" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>茶单</h1><p className="text-sm" style={{ color: TEA.textDim }}>九款精选，款款用心。每日限量供应。</p></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {TEAS.map((tea, i) => (
          <motion.div key={tea.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="p-6 rounded-lg border" style={{ background: TEA.card, borderColor: TEA.border }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{tea.name}</h3>
              <span className="text-xs px-2 py-0.5 rounded" style={{ color: TEA.green, background: "rgba(92,138,73,0.1)" }}>{tea.season}</span>
            </div>
            <p className="text-sm mb-4 leading-relaxed" style={{ color: TEA.textDim }}>{tea.desc}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm" style={{ color: TEA.accent }}>{tea.price}</span>
              <span className="text-xs" style={{ color: TEA.textMuted }}>#{String(i + 1).padStart(2, "0")}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-12"><h1 className="text-3xl mb-3" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>关于雾隐茶馆</h1><p className="text-sm" style={{ color: TEA.textDim }}>始于1897年 · 成都宽窄巷子</p></div>
      <div className="space-y-8">
        <section><h2 className="text-xl mb-4 flex items-center gap-2" style={{ color: TEA.text }}><Leaf className="w-5 h-5" style={{ color: TEA.green }} /> 百年老店</h2><p className="text-sm leading-relaxed" style={{ color: TEA.textDim }}>雾隐茶馆始建于清光绪二十三年（1897年），由陈氏先人创办于成都少城宽窄巷子。最初为川西茶马古道上的歇脚茶铺，后逐渐发展为成都名流雅士聚集之所。百年间虽历经战乱变迁，茶馆始终由陈氏后人代代相传，至今已传至第三代。</p></section>
        <section><h2 className="text-xl mb-4 flex items-center gap-2" style={{ color: TEA.text }}><Coffee className="w-5 h-5" style={{ color: TEA.accent }} /> 茶道传承</h2><p className="text-sm leading-relaxed" style={{ color: TEA.textDim }}>现任馆主老陈（陈国良）自幼习茶。馆内珍藏九把百年紫砂壶，每把壶底均有九筒标记，为陈氏家族世代相传之宝。</p></section>
        <section><h2 className="text-xl mb-4 flex items-center gap-2" style={{ color: TEA.text }}><Moon className="w-5 h-5" style={{ color: TEA.gold }} /> 深夜茶席</h2><p className="text-sm leading-relaxed" style={{ color: TEA.textDim }}>黄昏开门，天明闭户。每夜仅限九位客人——这一规矩自建馆以来从未改变。有人说九是极数；也有人说这跟陈家祖上传下来的一种牌戏有关。</p></section>
        <div className="p-6 rounded-lg border mt-8" style={{ background: TEA.card, borderColor: TEA.border }}><p className="text-sm leading-relaxed italic text-center" style={{ color: TEA.textDim }}>"茶有道，九为极。一壶老茶，等一位懂茶的人。"</p><p className="text-xs text-center mt-2" style={{ color: TEA.textMuted }}>—— 老陈</p></div>
      </div>
    </div>
  );
}

function VisitPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-12"><h1 className="text-3xl mb-3" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>探访预约</h1><p className="text-sm" style={{ color: TEA.textDim }}>每日限九位客人，请提前预约</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div className="p-6 rounded-lg border" style={{ background: TEA.card, borderColor: TEA.border }}><Clock className="w-6 h-6 mb-3" style={{ color: TEA.accent }} /><h3 className="text-lg mb-2" style={{ color: TEA.text }}>营业时间</h3><div className="space-y-2 text-sm" style={{ color: TEA.textDim }}><p>周一至周日</p><p className="text-lg" style={{ color: TEA.text }}>18:00 — 06:00</p><p className="text-xs mt-2" style={{ color: TEA.textMuted }}>深夜营业，天明打烊</p></div></div>
        <div className="p-6 rounded-lg border" style={{ background: TEA.card, borderColor: TEA.border }}><Coffee className="w-6 h-6 mb-3" style={{ color: TEA.gold }} /><h3 className="text-lg mb-2" style={{ color: TEA.text }}>茶席费用</h3><div className="space-y-2 text-sm" style={{ color: TEA.textDim }}><p>单人茶席：¥298 / 位</p><p>双人品茗：¥568 / 两位</p><p>深夜专场：¥980 / 位</p></div></div>
      </div>
      <div className="p-6 rounded-lg border mb-8" style={{ background: TEA.card, borderColor: TEA.border }}><h3 className="text-lg mb-4" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>预约须知</h3><ul className="space-y-3 text-sm" style={{ color: TEA.textDim }}>{["请至少提前一天通过电话或到店预约。","每晚仅接待 9 位茶客，约满即止。","首次到访的客人需由老茶客引荐。","入席后请将手机调至静音，尊重茶道礼仪。","深夜茶席期间，店内可能进行传统牌戏活动。有兴趣者可向馆主咨询。"].map((item, i) => (<li key={i} className="flex items-start gap-2"><span className="mt-0.5 shrink-0" style={{ color: TEA.accent }}>·</span><span>{item}</span></li>))}</ul></div>
      <div className="text-center"><p className="text-sm" style={{ color: TEA.textDim }}>预约电话：028-8619-XXXX</p></div>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-12"><h1 className="text-3xl mb-3" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>联系我们</h1><p className="text-sm" style={{ color: TEA.textDim }}>藏于闹市，静候知音</p></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[{ icon: MapPin, title: "地址", content: "成都市青羊区宽窄巷子\n西段深处·雾隐茶馆" },{ icon: Phone, title: "电话", content: "028-8619-XXXX\n（每日18:00后接听）" },{ icon: Mail, title: "邮箱", content: "wuyintea@xxxx.com\n（48小时内回复）" }].map((item, i) => (
          <motion.div key={item.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="p-6 rounded-lg border text-center" style={{ background: TEA.card, borderColor: TEA.border }}>
            <item.icon className="w-6 h-6 mx-auto mb-3" style={{ color: TEA.accent }} />
            <h3 className="text-lg mb-2" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>{item.title}</h3>
            <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: TEA.textDim }}>{item.content}</p>
          </motion.div>
        ))}
      </div>
      <div className="p-6 rounded-lg border text-center" style={{ background: TEA.card, borderColor: TEA.border }}>
        <p className="text-sm leading-relaxed mb-4" style={{ color: TEA.textDim }}>宽窄巷子西段深处，有一扇不起眼的木门。门上没有招牌，只有一副对联：</p>
        <p className="text-lg mb-1" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>雾里看花茶亦醉</p>
        <p className="text-lg" style={{ color: TEA.text, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>隐于闹市等君来</p>
        <p className="text-xs mt-6" style={{ color: TEA.textMuted }}>推门进去，就是另一个世界。</p>
      </div>
    </div>
  );
}

function SiteFooter({ searchCount, onReset }: { searchCount: number; onReset: () => void }) {
  return (
    <footer className="mt-auto py-6 border-t" style={{ background: TEA.footer, borderColor: "rgba(255,255,255,0.05)" }}>
      <div className="max-w-4xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm" style={{ color: TEA.footerText, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>雾隐茶馆 © 1897-2024</p>
            <p className="text-xs mt-1" style={{ color: "rgba(160,144,128,0.5)" }}>成都市青羊区宽窄巷子 · 每日18:00-06:00</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs" style={{ color: "rgba(160,144,128,0.4)" }}>茶有道 · 九为极</span>
            {searchCount > 0 && <span className="text-xs" style={{ color: "rgba(196,30,58,0.5)" }}>搜索次数：{searchCount}</span>}
            {searchCount > 0 && <button onClick={onReset} className="text-xs underline" style={{ color: "rgba(160,144,128,0.4)" }}>重置</button>}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ========== 浮动搜索栏（搜索结果页中使用） ==========
function FloatingSearchBar({ value, onChange, onSearch, onBackToSite }: {
  value: string; onChange: (v: string) => void; onSearch: (k: string) => void; onBackToSite: () => void;
}) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-4 py-2 flex items-center gap-2"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)" }}>
      <button onClick={onBackToSite} className="text-xs px-2 py-1 rounded flex items-center gap-1 shrink-0"
        style={{ color: "#ccc", border: "1px solid #444" }}>
        <ChevronLeft className="w-3 h-3" /> 茶馆
      </button>
      <div className="flex-1 flex items-center rounded overflow-hidden" style={{ background: "#1a1a1a", border: "1px solid #333" }}>
        <Search className="w-3.5 h-3.5 ml-2" style={{ color: "#666" }} />
        <input type="text" value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && value.trim() && onSearch(value.trim())}
          placeholder="搜索任何关键词……"
          className="flex-1 bg-transparent text-xs px-2 py-1.5 focus:outline-none"
          style={{ color: "#ccc" }} autoComplete="off" spellCheck={false} />
        <button onClick={() => value.trim() && onSearch(value.trim())}
          disabled={!value.trim()}
          className="px-3 py-1.5 text-xs disabled:opacity-30" style={{ color: "#c41e3a" }}>
          搜索
        </button>
      </div>
    </div>
  );
}

// ========== 搜索建议 ==========
function SearchSuggestions({ suggestions, onSelect }: { suggestions: string[]; onSelect: (k: string) => void }) {
  if (suggestions.length === 0) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
      className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-2xl z-50 overflow-hidden"
      style={{ background: TEA.card, border: `1px solid ${TEA.border}` }}>
      {suggestions.map((s) => (
        <button key={s} onClick={() => onSelect(s)}
          className="w-full text-left px-4 py-2.5 text-sm border-b last:border-b-0 flex items-center gap-2 transition-colors"
          style={{ color: TEA.text, borderColor: TEA.borderLight, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>
          <Search className="w-3.5 h-3.5 shrink-0" style={{ color: TEA.textDim }} />{s}
        </button>
      ))}
    </motion.div>
  );
}

// ========== 主组件 ==========
export default function SearchEngine() {
  type SitePage = "home" | "menu" | "about" | "visit" | "contact" | "result";
  const [currentPage, setCurrentPage] = useState<SitePage>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const searchKeyword = useGameStore(s => s.searchKeyword);
  const currentResultKey = useGameStore(s => s.currentResult);
  const clearCurrentResult = useGameStore(s => s.clearCurrentResult);
  const getResult = useGameStore(s => s.getResult);
  const searchedCount = useGameStore(s => s.searchedCount);
  const dismissIntro = useGameStore(s => s.dismissIntro);
  const showIntro = useGameStore(s => s.showIntro);
  const showEnding = useGameStore(s => s.showEnding);
  const endingType = useGameStore(s => s.endingType);
  const resetGame = useGameStore(s => s.resetGame);
  const adminLogin = useGameStore(s => s.adminLogin);
  const loginAdmin = useGameStore(s => s.loginAdmin);
  const decryptedFiles = useGameStore(s => s.decryptedFiles);
  const decryptFile = useGameStore(s => s.decryptFile);
  const unlockedKeywords = useGameStore(s => s.unlockedKeywords);

  const currentResult = currentResultKey ? getResult(currentResultKey) : null;
  const isDecrypted = currentResultKey ? decryptedFiles.includes(currentResultKey) : false;

  // 建议列表
  const allSuggestions = unlockedKeywords.length === 0 ? ["苏静"] : unlockedKeywords;
  const filteredSuggestions = inputText.trim()
    ? allSuggestions.filter(k => k.toLowerCase().includes(inputText.trim().toLowerCase())).slice(0, 5)
    : [];

  const handleSearch = (keyword: string) => {
    const trimmed = keyword.trim();
    if (!trimmed) return;
    searchKeyword(trimmed);
    setInputText("");
    setShowSuggestions(false);
    setCurrentPage("result");
  };

  const searchAndNavigate = useCallback((keyword: string) => {
    handleSearch(keyword);
  }, [handleSearch]);

  const handleReset = () => {
    resetGame();
    setCurrentPage("home");
    setInputText("");
    clearCurrentResult();
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); inputRef.current?.focus(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const navLinks = [
    { id: "home" as SitePage, label: "首页" },
    { id: "menu" as SitePage, label: "茶单" },
    { id: "about" as SitePage, label: "关于" },
    { id: "visit" as SitePage, label: "探访" },
    { id: "contact" as SitePage, label: "联系" },
  ];

  const isResultPage = currentPage === "result";

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: TEA.bg }}>
      <AnimatePresence>{showIntro && <IntroOverlay onDismiss={dismissIntro} />}</AnimatePresence>
      <AnimatePresence>{showEnding && endingType !== "" && <EndingOverlay endingType={endingType as "good" | "bad"} onReset={handleReset} />}</AnimatePresence>

      {/* 非结果页的网站头部 */}
      {!isResultPage && (
        <header className="shrink-0 z-30" style={{ background: TEA.headerBg }}>
          <div className="max-w-5xl mx-auto px-4 md:px-6">
            <div className="flex items-center justify-between h-14">
              <button onClick={() => { setCurrentPage("home"); clearCurrentResult(); }} className="flex items-center gap-2 shrink-0">
                <Leaf className="w-5 h-5" style={{ color: TEA.gold }} />
                <span className="text-lg tracking-wide hidden sm:inline" style={{ color: TEA.headerText, fontFamily: '"Noto Serif SC", "SimSun", serif' }}>雾隐茶馆</span>
              </button>
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map(link => (
                  <button key={link.id} onClick={() => { setCurrentPage(link.id); clearCurrentResult(); }}
                    className="px-3 py-1.5 text-sm rounded transition-colors"
                    style={{ color: currentPage === link.id ? TEA.headerText : "rgba(232,213,183,0.6)", background: currentPage === link.id ? "rgba(232,213,183,0.08)" : "transparent" }}>
                    {link.label}
                  </button>
                ))}
              </nav>
              <div ref={searchRef} className="relative hidden sm:block">
                <div className="flex items-center rounded-full overflow-hidden border" style={{ borderColor: "rgba(232,213,183,0.15)", background: "rgba(0,0,0,0.2)" }}>
                  <Search className="w-3.5 h-3.5 ml-3" style={{ color: "rgba(232,213,183,0.4)" }} />
                  <input ref={inputRef} type="text" value={inputText}
                    onChange={(e) => { setInputText(e.target.value); setShowSuggestions(true); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(inputText)}
                    onFocus={() => { if (inputText.trim()) setShowSuggestions(true); }}
                    placeholder="站内搜索……" className="w-32 lg:w-44 bg-transparent text-sm px-2 py-1.5 focus:outline-none"
                    style={{ color: TEA.headerText }} autoComplete="off" spellCheck={false} />
                  <button onClick={() => handleSearch(inputText)} disabled={!inputText.trim()}
                    className="px-3 py-1.5 text-xs transition-colors disabled:opacity-30" style={{ color: TEA.headerText }}>搜索</button>
                </div>
                <SearchSuggestions suggestions={filteredSuggestions} onSelect={handleSearch} />
              </div>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-1.5" style={{ color: TEA.headerText }}>
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden border-t" style={{ borderColor: "rgba(232,213,183,0.1)" }}>
                <div className="px-4 py-3 space-y-1">
                  {navLinks.map(link => (
                    <button key={link.id} onClick={() => { setCurrentPage(link.id); clearCurrentResult(); setMobileMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm rounded block" style={{ color: TEA.headerText }}>{link.label}</button>
                  ))}
                  <div className="pt-2 px-2">
                    <div className="flex items-center rounded border" style={{ borderColor: "rgba(232,213,183,0.15)", background: "rgba(0,0,0,0.2)" }}>
                      <Search className="w-3.5 h-3.5 ml-2" style={{ color: "rgba(232,213,183,0.4)" }} />
                      <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch(inputText)}
                        placeholder="站内搜索……" className="flex-1 bg-transparent text-sm px-2 py-1.5 focus:outline-none"
                        style={{ color: TEA.headerText }} autoComplete="off" />
                      <button onClick={() => handleSearch(inputText)} className="px-3 py-1.5 text-xs" style={{ color: TEA.headerText }}>搜索</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      )}

      {/* 结果页：浮动搜索栏 */}
      {isResultPage && (
        <FloatingSearchBar value={inputText} onChange={setInputText} onSearch={handleSearch} onBackToSite={() => { clearCurrentResult(); setCurrentPage("home"); }} />
      )}

      {/* 主体 */}
      <main className="flex-1 overflow-y-auto" style={{ paddingTop: isResultPage ? 36 : 0 }}>
        {isResultPage && currentResult ? (
          <ResultPageRouter
            result={currentResult} isDecrypted={isDecrypted} isAdminLoggedIn={adminLogin.isLoggedIn}
            onDecrypt={(pw) => currentResultKey && decryptFile(currentResultKey, pw)}
            onLogin={(u, p) => loginAdmin(u, p)}
            onBack={() => { clearCurrentResult(); setCurrentPage("home"); }}
            onSearch={searchAndNavigate}
          />
        ) : isResultPage && !currentResult ? (
          <div className="min-h-full flex items-center justify-center" style={{ background: "#faf6f0" }}>
            <div className="text-center">
              <Search className="w-12 h-12 mx-auto mb-4" style={{ color: TEA.textMuted }} />
              <p className="text-sm" style={{ color: TEA.textDim }}>未找到相关信息</p>
              <button onClick={() => { setCurrentPage("home"); clearCurrentResult(); }} className="mt-4 text-xs underline" style={{ color: TEA.accent }}>返回网站</button>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <AnimatePresence mode="wait">
              <motion.div key={currentPage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {currentPage === "home" && <HomePage onSearch={handleSearch} />}
                {currentPage === "menu" && <TeaMenuPage />}
                {currentPage === "about" && <AboutPage />}
                {currentPage === "visit" && <VisitPage />}
                {currentPage === "contact" && <ContactPage />}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* 页脚 */}
      <SiteFooter searchCount={searchedCount} onReset={handleReset} />
    </div>
  );
}
