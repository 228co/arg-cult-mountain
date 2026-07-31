import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Clock,
  ChevronDown,
  FileText,
  MessageCircle,
  Image,
  Globe,
  Lock,
  Shield,
  LogIn,
  LogOut,
  ArrowLeft,
  RefreshCw,
  TerminalIcon,
  Newspaper,
  Users,
  Hash,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  XCircle,
  User,
  Key,
  type LucideIcon,
} from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  NoiseOverlay,
  ScanLines,
  VignetteOverlay,
} from "@/components/effects/BackgroundEffects";
import type { SearchResult, SearchClue, ResultType } from "@/types/game";

// ========== 类型标签映射 ==========

const TYPE_LABELS: Record<ResultType, string> = {
  webpage: "网页",
  news: "新闻",
  forum: "论坛",
  social: "社交",
  chat: "聊天",
  photo: "照片",
  document: "文档",
  encrypted: "加密",
  admin: "管理后台",
  deep_web: "里网站",
  terminal: "终端",
  full_report: "完整报告",
};

const TYPE_ICONS: Record<ResultType, LucideIcon> = {
  webpage: Globe,
  news: Newspaper,
  forum: Users,
  social: Hash,
  chat: MessageCircle,
  photo: Image,
  document: FileText,
  encrypted: Lock,
  admin: Shield,
  deep_web: Eye,
  terminal: TerminalIcon,
  full_report: FileText,
};

const TYPE_COLORS: Record<ResultType, string> = {
  webpage: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  news: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  forum: "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
  social: "text-pink-400 border-pink-400/30 bg-pink-400/10",
  chat: "text-green-400 border-green-400/30 bg-green-400/10",
  photo: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  document: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  encrypted: "text-cult-red border-cult-red/30 bg-cult-red/10",
  admin: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  deep_web: "text-red-500 border-red-500/30 bg-red-500/10",
  terminal: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  full_report: "text-cult-gold border-cult-gold/30 bg-cult-gold/10",
};

// ========== 工具函数 ==========

/** 简单 Markdown 渲染为 JSX */
function renderMarkdown(content: string): React.ReactNode {
  const lines = content.split("\n");
  return lines.map((line, i) => {
    // 标题
    if (line.startsWith("## ")) {
      return (
        <h3 key={i} className="text-cult-text-bright text-lg font-bold mt-4 mb-2 first:mt-0">
          {line.slice(3)}
        </h3>
      );
    }
    if (line.startsWith("# ")) {
      return (
        <h2 key={i} className="text-cult-text-bright text-xl font-bold mt-4 mb-2 first:mt-0">
          {line.slice(2)}
        </h2>
      );
    }
    // 分隔线
    if (line.match(/^---+$/)) {
      return <hr key={i} className="my-3 border-cult-border" />;
    }
    // 加粗
    const bolded = line.replace(/\*\*(.+?)\*\*/g, (_m, text) => {
      return `||BOLD||${text}||/BOLD||`;
    });
    if (bolded.includes("||BOLD||")) {
      const parts = bolded.split(/(\|\|BOLD\|\|.*?\|\|\/BOLD\|\|)/g);
      return (
        <p key={i} className="text-cult-text text-sm leading-relaxed my-1">
          {parts.map((part, j) => {
            if (part.startsWith("||BOLD||")) {
              const inner = part.replace("||BOLD||", "").replace("||/BOLD||", "");
              return (
                <strong key={j} className="text-cult-text-bright font-semibold">
                  {inner}
                </strong>
              );
            }
            return part;
          })}
        </p>
      );
    }
    // 空行
    if (line.trim() === "") {
      return <br key={i} />;
    }
    return (
      <p key={i} className="text-cult-text text-sm leading-relaxed my-1">
        {line}
      </p>
    );
  });
}

/** 从 content 提取纯文本关键词用于高亮匹配 */
function extractKeywordFromContent(content: string): string {
  const firstLine = content.split("\n")[0];
  if (firstLine.startsWith("## ") || firstLine.startsWith("# ")) {
    return firstLine.replace(/^#+\s*/, "").trim();
  }
  return "";
}

// ========== 子组件：Intro 动画 ==========

function IntroOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [phase, setPhase] = useState<"loading" | "info" | "ready">("loading");
  const [typedText, setTypedText] = useState("");

  const fullLoadingText =
    "正在恢复设备数据……\n数据源：[苏静] 手机存储\n加密状态：已破解\n恢复进度：100%";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < fullLoadingText.length) {
        setTypedText(fullLoadingText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        setTimeout(() => setPhase("info"), 1500);
      }
    }, 35);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase === "info") {
      const timer = setTimeout(() => setPhase("ready"), 3500);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <NoiseOverlay />
      <ScanLines />
      <VignetteOverlay />

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-mono text-cult-text text-sm leading-relaxed whitespace-pre-wrap max-w-lg px-8"
          >
            <div className="text-cult-text-dim mb-4 text-xs">
              [系统日志] DATA_RECOVERY_TOOL v3.7.2
            </div>
            {typedText}
            <span className="cursor-blink" />
            <div className="mt-3 w-full h-1 bg-cult-border rounded overflow-hidden">
              <motion.div
                className="h-full bg-cult-red-bright"
                initial={{ width: "0%" }}
                animate={{
                  width:
                    typedText.length >= fullLoadingText.length
                      ? "100%"
                      : `${(typedText.length / fullLoadingText.length) * 100}%`,
                }}
                transition={{ duration: 0.1 }}
              />
            </div>
            {typedText.length >= fullLoadingText.length && (
              <motion.p
                className="mt-3 text-cult-text-dim text-xs"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.6, repeat: 3 }}
              >
                恢复完成。正在加载案件档案……
              </motion.p>
            )}
          </motion.div>
        )}

        {phase === "info" && (
          <motion.div
            key="info"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center max-w-lg px-8"
          >
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mb-6"
            >
              <span className="font-mono text-xs text-cult-red-bright border border-cult-red/40 px-3 py-1 rounded">
                案件编号：CD-2024-1018
              </span>
            </motion.div>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="font-mono text-sm text-cult-text-bright mb-6 leading-relaxed"
            >
              苏静，21岁，四川大学民俗学专业
            </motion.p>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.3 }}
              className="font-mono text-sm text-cult-text-dim mb-3"
            >
              最后出现：宽窄巷子附近 2024年10月15日
            </motion.p>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.8 }}
              className="font-mono text-xs text-cult-text-dim/60 mb-8"
            >
              失踪已超过72小时。警方调查无实质性进展。
              <br />
              她的手机中留下了大量关于一家茶馆的调查笔记。
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
            >
              <p className="font-mono text-xs text-cult-red-bright/70 mb-4">
                通过关键词搜索，还原她最后的调查轨迹。
              </p>
            </motion.div>
          </motion.div>
        )}

        {phase === "ready" && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.button
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              onClick={onDismiss}
              className="btn-cult text-sm px-8 py-3"
            >
              开始调查
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========== 子组件：结局画面 ==========

function EndingOverlay({
  endingType,
  onReset,
}: {
  endingType: "good" | "bad";
  onReset: () => void;
}) {
  const isGood = endingType === "good";

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{
        background: isGood
          ? "radial-gradient(ellipse at center, rgba(20,50,20,0.6) 0%, rgba(0,0,0,0.95) 70%)"
          : "radial-gradient(ellipse at center, rgba(50,10,10,0.6) 0%, rgba(0,0,0,0.95) 70%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
    >
      <NoiseOverlay />
      <ScanLines />
      <VignetteOverlay />

      {/* 色调叠加 */}
      <div
        className="fixed inset-0 pointer-events-none z-[99]"
        style={{
          background: isGood
            ? "radial-gradient(ellipse at center, rgba(34,197,94,0.08) 0%, transparent 60%)"
            : "radial-gradient(ellipse at center, rgba(220,38,38,0.1) 0%, transparent 60%)",
        }}
      />

      <motion.div
        className="text-center max-w-lg px-8 relative z-[101]"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
      >
        {/* 图标 */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8, type: "spring" }}
          className="mb-6"
        >
          {isGood ? (
            <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
          ) : (
            <AlertTriangle className="w-16 h-16 mx-auto text-cult-red-bright" />
          )}
        </motion.div>

        <motion.h2
          className={`font-mono text-2xl mb-4 ${
            isGood ? "text-green-400" : "text-cult-red-bright"
          }`}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          {isGood ? "调查结束 — 归途" : "调查结束 — 第49号茶客"}
        </motion.h2>

        <motion.p
          className="font-mono text-sm text-cult-text leading-relaxed mb-4"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.6 }}
        >
          {isGood
            ? "所有失踪者已被找回。苏静在医院苏醒。九筒会主要成员归案。案件的真相终于大白于天下。"
            : "你已被邀请入局。牌桌上又多了一位茶客。但也许……下一次，结果会不同。"}
        </motion.p>

        <motion.p
          className="font-mono text-xs text-cult-text-dim mb-8"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 2 }}
        >
          {isGood
            ? "—— 苏静的最后一条消息：'你找到了我藏在里面的东西。谢谢。'"
            : "—— '下一个。再试一次。'"}
        </motion.p>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          onClick={onReset}
          className={`btn-cult text-sm px-6 py-2 flex items-center gap-2 mx-auto ${
            isGood ? "border-green-500 text-green-400 hover:bg-green-500 hover:text-black" : ""
          }`}
        >
          <RefreshCw className="w-4 h-4" />
          重新开始
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ========== 子组件：搜索建议下拉 ==========

function SuggestionsDropdown({
  suggestions,
  inputText,
  onSelect,
  visible,
}: {
  suggestions: string[];
  inputText: string;
  onSelect: (keyword: string) => void;
  visible: boolean;
}) {
  if (!visible || suggestions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="absolute top-full left-0 right-0 mt-1 bg-cult-surface border border-cult-border rounded-lg shadow-2xl z-50 overflow-hidden"
    >
      {suggestions.map((s, i) => {
        const lowerInput = inputText.toLowerCase();
        const lowerS = s.toLowerCase();
        const matchIndex = lowerS.indexOf(lowerInput);

        return (
          <button
            key={s}
            onClick={() => onSelect(s)}
            className="w-full text-left px-4 py-2.5 font-mono text-sm text-cult-text hover:bg-cult-red/10 hover:text-cult-text-bright transition-colors flex items-center gap-2 border-b border-cult-border/50 last:border-b-0"
          >
            <Search className="w-3.5 h-3.5 text-cult-text-dim shrink-0" />
            {matchIndex >= 0 ? (
              <span>
                {s.slice(0, matchIndex)}
                <span className="text-cult-red-bright font-semibold">
                  {s.slice(matchIndex, matchIndex + inputText.length)}
                </span>
                {s.slice(matchIndex + inputText.length)}
              </span>
            ) : (
              <span>{s}</span>
            )}
          </button>
        );
      })}
    </motion.div>
  );
}

// ========== 子组件：搜索结果渲染 ==========

function ResultRenderer({
  result,
  isDecrypted,
  isAdminLoggedIn,
  onDecrypt,
  onLogin,
  onClueClick,
}: {
  result: SearchResult;
  isDecrypted: boolean;
  isAdminLoggedIn: boolean;
  onDecrypt: (password: string) => void;
  onLogin: (username: string, password: string) => void;
  onClueClick: (keyword: string) => void;
}) {
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [decrypting, setDecrypting] = useState(false);

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleDecrypt = () => {
    setDecrypting(true);
    onDecrypt(passwordInput);
    setTimeout(() => setDecrypting(false), 300);
  };

  const handleLogin = () => {
    setLoggingIn(true);
    setLoginError("");
    const success = true; // onLogin is called, store handles validation
    onLogin(loginUser, loginPass);
    setTimeout(() => {
      setLoggingIn(false);
      // check if still not logged in
    }, 500);
  };

  const TypeIcon = TYPE_ICONS[result.type];
  const typeColor = TYPE_COLORS[result.type];

  // ===== 加密类型：密码输入 =====
  if (result.type === "encrypted" && !isDecrypted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12 px-6"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cult-red/10 border border-cult-red/30 mb-4">
          <Lock className="w-8 h-8 text-cult-red-bright" />
        </div>
        <h3 className="font-mono text-lg text-cult-text-bright mb-2">
          {result.title}
        </h3>
        {result.meta && (
          <p className="font-mono text-xs text-cult-text-dim mb-6">{result.meta}</p>
        )}
        <div className="font-mono text-sm text-cult-text-dim mb-6 whitespace-pre-wrap text-left max-w-md mx-auto leading-relaxed">
          {renderMarkdown(result.content)}
        </div>
        <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
          <div className="relative flex-1">
            <input
              type={showPassword ? "text" : "password"}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleDecrypt()}
              placeholder="输入密码……"
              className="w-full bg-cult-bg border border-cult-border text-cult-text px-3 py-2 pr-9 font-mono text-sm rounded focus:border-cult-red-bright focus:outline-none placeholder:text-cult-text-dim"
              autoFocus
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-cult-text-dim hover:text-cult-text"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          <button
            onClick={handleDecrypt}
            disabled={!passwordInput.trim() || decrypting}
            className="btn-cult text-xs px-4 py-2 flex items-center gap-1.5 shrink-0"
          >
            <Key className="w-3.5 h-3.5" />
            {decrypting ? "解密中……" : "解密"}
          </button>
        </div>
      </motion.div>
    );
  }

  // ===== 管理后台类型：登录表单 =====
  if (result.type === "admin" && !isAdminLoggedIn) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12 px-6"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-400/10 border border-orange-400/30 mb-4">
          <Shield className="w-8 h-8 text-orange-400" />
        </div>
        <h3 className="font-mono text-lg text-cult-text-bright mb-2">
          {result.title}
        </h3>
        <p className="font-mono text-xs text-cult-text-dim mb-6">
          需要管理员账号登录
        </p>
        <div className="font-mono text-sm text-cult-text-dim mb-6 whitespace-pre-wrap text-left max-w-md mx-auto leading-relaxed">
          {renderMarkdown(result.content)}
        </div>
        <div className="space-y-3 max-w-xs mx-auto">
          <input
            type="text"
            value={loginUser}
            onChange={(e) => setLoginUser(e.target.value)}
            placeholder="用户名"
            className="w-full bg-cult-bg border border-cult-border text-cult-text px-3 py-2 font-mono text-sm rounded focus:border-cult-red-bright focus:outline-none placeholder:text-cult-text-dim"
          />
          <input
            type="password"
            value={loginPass}
            onChange={(e) => setLoginPass(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="密码"
            className="w-full bg-cult-bg border border-cult-border text-cult-text px-3 py-2 font-mono text-sm rounded focus:border-cult-red-bright focus:outline-none placeholder:text-cult-text-dim"
          />
          {loginError && (
            <p className="font-mono text-xs text-cult-red-bright">{loginError}</p>
          )}
          <button
            onClick={handleLogin}
            disabled={!loginUser.trim() || !loginPass.trim() || loggingIn}
            className="btn-cult text-sm px-6 py-2 flex items-center gap-2 mx-auto"
          >
            <LogIn className="w-4 h-4" />
            {loggingIn ? "登录中……" : "登录"}
          </button>
        </div>
      </motion.div>
    );
  }

  // ===== 里网站类型：权限检查 =====
  if (result.type === "deep_web" && !isAdminLoggedIn && result.requiresLogin) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 px-6"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 mb-4">
          <EyeOff className="w-8 h-8 text-red-400" />
        </div>
        <h3 className="font-mono text-lg text-cult-text-bright mb-2">
          访问受限
        </h3>
        <p className="font-mono text-sm text-cult-text-dim">
          请先登录管理后台
        </p>
        <p className="font-mono text-xs text-cult-text-dim/60 mt-2">
          搜索管理后台页面（如 "wuyintea 后台" 或 "管理后台"）并登录
        </p>
      </motion.div>
    );
  }

  // ===== 正常内容渲染 =====
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col"
    >
      {/* 类型特定的内容包装 */}
      {result.type === "webpage" && <WebpageResult result={result} />}
      {result.type === "news" && <NewsResult result={result} />}
      {result.type === "forum" && <ForumResult result={result} />}
      {result.type === "social" && <SocialResult result={result} />}
      {result.type === "chat" && <ChatResult result={result} />}
      {result.type === "photo" && <PhotoResult result={result} />}
      {result.type === "document" && <DocumentResult result={result} />}
      {result.type === "terminal" && <TerminalResult result={result} />}
      {result.type === "full_report" && <FullReportResult result={result} />}
      {result.type === "deep_web" && <DeepWebResult result={result} />}
      {(result.type === "admin" || result.type === "encrypted") && (
        <DecryptedContent result={result} />
      )}

      {/* 底部线索芯片 */}
      {result.clues.length > 0 && (
        <div className="mt-6 pt-4 border-t border-cult-border">
          <span className="font-mono text-xs text-cult-gold-dim mr-2">线索</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {result.clues
              .filter((c) => !c.hidden)
              .map((clue, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  onClick={() => onClueClick(clue.nextKeyword)}
                  className="px-3 py-1.5 font-mono text-xs border border-cult-gold/40 text-cult-gold bg-cult-gold/5 rounded hover:bg-cult-gold/15 hover:border-cult-gold/70 transition-all cursor-pointer"
                >
                  {clue.text}
                </motion.button>
              ))}
          </div>
        </div>
      )}

      {/* 干扰项标识 */}
      {result.clues.length === 0 && (
        <div className="mt-4 pt-3 border-t border-cult-border/50">
          <p className="font-mono text-xs text-cult-text-dim/50 italic text-center">
            未发现可用的线索
          </p>
        </div>
      )}
    </motion.div>
  );
}

// ========== 各类型结果子组件 ==========

function WebpageResult({ result }: { result: SearchResult }) {
  return (
    <div>
      {/* 模拟浏览器栏 */}
      <div className="flex items-center gap-2 px-3 py-2 bg-cult-bg/80 border-b border-cult-border rounded-t-lg mb-3">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
        </div>
        <div className="flex-1 mx-3 bg-cult-surface border border-cult-border rounded px-3 py-1 font-mono text-xs text-cult-text-dim truncate">
          🔒 {result.keyword} — 搜索结果
        </div>
      </div>
      <div className="px-4 pb-4">{renderMarkdown(result.content)}</div>
    </div>
  );
}

function NewsResult({ result }: { result: SearchResult }) {
  return (
    <div>
      {/* 新闻头图占位 */}
      <div className="relative h-32 bg-gradient-to-b from-cult-red/10 to-cult-surface flex items-center justify-center mb-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-8 gap-0.5 w-full h-full">
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} className="bg-cult-red/30" />
            ))}
          </div>
        </div>
        <Newspaper className="w-8 h-8 text-cult-text-dim/40" />
      </div>
      <div className="px-4 pb-4">
        <h2 className="font-display text-lg text-cult-text-bright mb-2 leading-snug">
          {result.title}
        </h2>
        {result.meta && (
          <p className="font-mono text-xs text-cult-text-dim mb-3 border-b border-cult-border/50 pb-2">
            {result.meta}
          </p>
        )}
        {renderMarkdown(result.content)}
      </div>
    </div>
  );
}

function ForumResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      {/* 论坛用户信息 */}
      <div className="flex items-start gap-3 mb-3 pb-3 border-b border-cult-border/50">
        <div className="w-10 h-10 rounded-full bg-cult-border flex items-center justify-center shrink-0">
          <User className="w-5 h-5 text-cult-text-dim" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-mono text-base text-cult-text-bright leading-snug">
            {result.title}
          </h3>
          {result.meta && (
            <p className="font-mono text-xs text-cult-text-dim mt-0.5">{result.meta}</p>
          )}
        </div>
      </div>
      {renderMarkdown(result.content)}
    </div>
  );
}

function SocialResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      {/* 小红书风格 */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center">
          <Hash className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="font-mono text-sm text-cult-text-bright">小红书 · 搜索结果</p>
          {result.meta && (
            <p className="font-mono text-xs text-cult-text-dim">{result.meta}</p>
          )}
        </div>
      </div>
      <div className="bg-cult-bg/50 rounded-lg p-3 border border-cult-border/50">
        <h3 className="font-mono text-sm text-cult-text-bright mb-2">{result.title}</h3>
        {renderMarkdown(result.content)}
      </div>
    </div>
  );
}

function ChatResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center shrink-0">
          <MessageCircle className="w-4 h-4 text-green-400" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-mono text-sm text-cult-text-bright">聊天记录</span>
            <span className="font-mono text-xs text-cult-text-dim">
              {result.meta || "2024-10-15 22:47"}
            </span>
          </div>
          <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-3 mt-2">
            {renderMarkdown(result.content)}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhotoResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      <div className="relative aspect-video bg-cult-bg border border-cult-border rounded-lg flex items-center justify-center mb-3 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cult-red/5 to-purple-500/5" />
        {result.imageUrl ? (
          <img
            src={result.imageUrl}
            alt={result.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <Image className="w-10 h-10 text-cult-text-dim/30 mx-auto mb-2" />
            <p className="font-mono text-xs text-cult-text-dim/40">[图片占位]</p>
          </div>
        )}
      </div>
      <h3 className="font-mono text-sm text-cult-text-bright mb-1">{result.title}</h3>
      {result.meta && (
        <p className="font-mono text-xs text-cult-text-dim mb-2">{result.meta}</p>
      )}
      {result.content && (
        <div className="font-mono text-sm text-cult-text-dim italic">
          {result.content}
        </div>
      )}
    </div>
  );
}

function DocumentResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-cult-border/50">
        <FileText className="w-5 h-5 text-yellow-400" />
        <h3 className="font-mono text-sm text-cult-text-bright">{result.title}</h3>
        {result.meta && (
          <span className="font-mono text-xs text-cult-text-dim ml-auto">{result.meta}</span>
        )}
      </div>
      <div className="max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {renderMarkdown(result.content)}
      </div>
    </div>
  );
}

function TerminalResult({ result }: { result: SearchResult }) {
  return (
    <div className="bg-black rounded-lg border border-emerald-500/20 overflow-hidden mx-4 mb-4">
      {/* 终端标题栏 */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-cult-bg/80 border-b border-emerald-500/10">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/10" />
        </div>
        <span className="font-mono text-[10px] text-emerald-400/50 ml-2">
          terminal — {result.meta || "system"}
        </span>
      </div>
      {/* 终端内容 */}
      <div className="p-4 font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-[500px] overflow-y-auto">
        {result.content}
      </div>
    </div>
  );
}

function FullReportResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      <div className="bg-cult-bg/50 border border-cult-gold/20 rounded-lg p-4">
        {renderMarkdown(result.content)}
      </div>
    </div>
  );
}

function DeepWebResult({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      {/* 深网风格：暗色面板 + 装饰边框 */}
      <div className="relative border border-red-500/20 rounded-lg overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3 text-red-400/60">
            <Eye className="w-4 h-4" />
            <span className="font-mono text-xs tracking-widest uppercase">
              {result.meta || "DEEP WEB ACCESS"}
            </span>
          </div>
          <div className="font-mono text-sm text-cult-text leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto">
            {result.content}
          </div>
        </div>
      </div>
    </div>
  );
}

function DecryptedContent({ result }: { result: SearchResult }) {
  return (
    <div className="px-4 pb-4">
      <div className="flex items-center gap-2 mb-3 text-green-400/70">
        <CheckCircle className="w-4 h-4" />
        <span className="font-mono text-xs">已解密 / 已登录</span>
      </div>
      {renderMarkdown(result.content)}
    </div>
  );
}

// ========== 主组件 ==========

export default function SearchEngine() {
  // ---- 本地状态 ----
  const [inputText, setInputText] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // ---- Store ----
  const searchKeyword = useGameStore((s) => s.searchKeyword);
  const searchHistory = useGameStore((s) => s.searchHistory);
  const currentResultKey = useGameStore((s) => s.currentResult);
  const clearCurrentResult = useGameStore((s) => s.clearCurrentResult);
  const setCurrentResult = useGameStore((s) => s.setCurrentResult);
  const getResult = useGameStore((s) => s.getResult);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const searchedCount = useGameStore((s) => s.searchedCount);
  const dismissIntro = useGameStore((s) => s.dismissIntro);
  const showIntro = useGameStore((s) => s.showIntro);
  const showEnding = useGameStore((s) => s.showEnding);
  const endingType = useGameStore((s) => s.endingType);
  const resetGame = useGameStore((s) => s.resetGame);
  const adminLogin = useGameStore((s) => s.adminLogin);
  const loginAdmin = useGameStore((s) => s.loginAdmin);
  const decryptedFiles = useGameStore((s) => s.decryptedFiles);
  const decryptFile = useGameStore((s) => s.decryptFile);
  const unlockedKeywords = useGameStore((s) => s.unlockedKeywords);

  // ---- 派生数据 ----
  const currentResult = currentResultKey ? getResult(currentResultKey) : null;
  const isDistractor = currentResult ? currentResult.clues.length === 0 : false;
  const isDecrypted = currentResultKey ? decryptedFiles.includes(currentResultKey) : false;
  const isAdminLoggedIn = adminLogin.isLoggedIn;

  // 建议列表：匹配 unlockedKeywords，首关键词 "苏静" 始终可用
  const allSuggestions = unlockedKeywords.length === 0 ? ["苏静"] : unlockedKeywords;
  const filteredSuggestions = inputText.trim()
    ? allSuggestions
        .filter((k) => k.toLowerCase().includes(inputText.toLowerCase().trim()))
        .slice(0, 5)
    : [];

  // ---- 处理函数 ----

  const handleSearch = useCallback(
    (keyword: string) => {
      const trimmed = keyword.trim();
      if (!trimmed) return;
      searchKeyword(trimmed);
      setInputText("");
      setSuggestionsVisible(false);
      setSelectedSuggestionIndex(-1);
    },
    [searchKeyword],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    setSuggestionsVisible(true);
    setSelectedSuggestionIndex(-1);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (
        suggestionsVisible &&
        selectedSuggestionIndex >= 0 &&
        filteredSuggestions[selectedSuggestionIndex]
      ) {
        // 选择建议项
        handleSearch(filteredSuggestions[selectedSuggestionIndex]);
      } else {
        // 直接搜索
        handleSearch(inputText);
      }
    } else if (e.key === "ArrowDown" && suggestionsVisible) {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === "ArrowUp" && suggestionsVisible) {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1,
      );
    } else if (e.key === "Escape") {
      setSuggestionsVisible(false);
      setSelectedSuggestionIndex(-1);
    }
  };

  const handleSuggestionSelect = (keyword: string) => {
    handleSearch(keyword);
  };

  const handleHistoryClick = (keyword: string) => {
    setCurrentResult(keyword);
    setInputText("");
  };

  const handleClueClick = (keyword: string) => {
    handleSearch(keyword);
  };

  const handleDecrypt = (password: string) => {
    if (currentResultKey) {
      decryptFile(currentResultKey, password);
    }
  };

  const handleLogin = (username: string, password: string) => {
    loginAdmin(username, password);
  };

  const handleReset = () => {
    resetGame();
    setInputText("");
  };

  // 点击外部关闭建议
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSuggestionsVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 聚焦输入框快捷键 Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ---- 渲染 ----

  return (
    <div className="h-full w-full bg-cult-bg flex flex-col relative overflow-hidden">
      <NoiseOverlay />
      <ScanLines />
      <VignetteOverlay />

      {/* ===== Intro 画面 ===== */}
      <AnimatePresence>
        {showIntro && <IntroOverlay onDismiss={dismissIntro} />}
      </AnimatePresence>

      {/* ===== 结局画面 ===== */}
      <AnimatePresence>
        {showEnding && endingType !== "" && (
          <EndingOverlay
            endingType={endingType as "good" | "bad"}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      {/* ===== 顶栏 ===== */}
      <header className="h-12 border-b border-cult-border bg-cult-surface/80 backdrop-blur-sm flex items-center px-4 gap-4 shrink-0 z-10">
        {/* 标题 */}
        <h1 className="font-mono text-sm text-cult-text-bright whitespace-nowrap">
          雾隐茶馆 — 关键词搜查引擎
        </h1>

        {/* 进度条 */}
        <div className="flex-1 max-w-md mx-auto">
          <ProgressBar
            progress={Math.min(
              100,
              Math.round((searchHistory.length / 25) * 100),
            )}
          />
        </div>

        {/* 搜索计数 */}
        <div className="font-mono text-xs text-cult-text-dim whitespace-nowrap flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-cult-red-bright" />
          <span>
            已搜索{" "}
            <span className="text-cult-red-bright">{searchedCount}</span> 次
          </span>
          {adminLogin.isLoggedIn && (
            <span className="text-cult-gold text-xs ml-1">
              · 管理:{adminLogin.username}
            </span>
          )}
        </div>
      </header>

      {/* ===== 主体区域 ===== */}
      <div className="flex-1 flex overflow-hidden">
        {/* ===== 左侧历史侧边栏 ===== */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-r border-cult-border bg-cult-surface/50 overflow-hidden shrink-0 flex flex-col"
            >
              <div className="flex items-center justify-between px-3 py-3 border-b border-cult-border/50">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cult-text-dim" />
                  <span className="font-mono text-xs text-cult-text">
                    搜索历史
                  </span>
                </div>
                <span className="font-mono text-xs text-cult-text-dim bg-cult-bg px-1.5 py-0.5 rounded">
                  {searchHistory.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {searchHistory.length === 0 ? (
                  <p className="font-mono text-xs text-cult-text-dim/50 text-center py-8 px-2">
                    暂无搜索记录
                  </p>
                ) : (
                  [...searchHistory].reverse().map((keyword, i) => {
                    const histResult = getResult(keyword);
                    const isDist =
                      histResult && histResult.clues.length === 0;
                    const isActive = keyword === currentResultKey;

                    return (
                      <motion.button
                        key={`${keyword}-${i}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => handleHistoryClick(keyword)}
                        className={`w-full text-left px-2 py-1.5 rounded font-mono text-xs transition-colors flex items-center gap-2 group ${
                          isActive
                            ? "bg-cult-red/10 border border-cult-red/20 text-cult-red-bright"
                            : "text-cult-text-dim hover:bg-cult-bg hover:text-cult-text border border-transparent"
                        }`}
                      >
                        {isDist ? (
                          <XCircle className="w-3 h-3 text-cult-text-dim/40 shrink-0" />
                        ) : (
                          <Search className="w-3 h-3 text-cult-text-dim/60 shrink-0" />
                        )}
                        <span className="truncate">{keyword}</span>
                      </motion.button>
                    );
                  })
                )}
              </div>

              {/* 收起按钮 */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="border-t border-cult-border/50 py-2 flex items-center justify-center gap-1 font-mono text-xs text-cult-text-dim hover:text-cult-text transition-colors"
              >
                <ChevronDown className="w-3 h-3 rotate-90" />
                收起侧栏
              </button>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* 侧栏折叠按钮（侧栏收起时显示） */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute left-0 top-12 z-20 mt-2 ml-1 p-1.5 rounded bg-cult-surface border border-cult-border text-cult-text-dim hover:text-cult-text transition-colors"
            title="展开搜索历史"
          >
            <ChevronDown className="w-4 h-4 -rotate-90" />
          </button>
        )}

        {/* ===== 主内容区 ===== */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* ---- 搜索输入区域 ---- */}
          <div className="px-6 pt-10 pb-4 flex flex-col items-center">
            <motion.div
              ref={searchContainerRef}
              className="relative w-full max-w-2xl"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {/* 搜索框 */}
              <div className="relative group">
                <div className="absolute inset-0 rounded-lg bg-cult-red/5 opacity-0 group-focus-within:opacity-100 group-focus-within:shadow-[0_0_20px_rgba(196,30,58,0.15)] transition-all duration-300 pointer-events-none" />
                <div className="relative flex items-center bg-cult-surface border border-cult-border rounded-lg overflow-hidden transition-colors group-focus-within:border-cult-red/50">
                  <Search className="w-5 h-5 text-cult-text-dim ml-4 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={handleInputChange}
                    onKeyDown={handleInputKeyDown}
                    onFocus={() => {
                      if (inputText.trim()) setSuggestionsVisible(true);
                    }}
                    placeholder="输入关键词搜索……"
                    className="flex-1 bg-transparent text-cult-text font-mono text-base px-3 py-3.5 placeholder:text-cult-text-dim focus:outline-none"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button
                    onClick={() => handleSearch(inputText)}
                    disabled={!inputText.trim()}
                    className="mr-2 px-4 py-1.5 font-mono text-xs border border-cult-border rounded text-cult-text-dim hover:text-cult-text-bright hover:border-cult-red/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                  >
                    搜索
                  </button>
                </div>

                {/* 建议下拉 */}
                <AnimatePresence>
                  <SuggestionsDropdown
                    suggestions={filteredSuggestions}
                    inputText={inputText}
                    onSelect={handleSuggestionSelect}
                    visible={suggestionsVisible && filteredSuggestions.length > 0}
                  />
                </AnimatePresence>
              </div>

              {/* 搜索计数提示 */}
              {searchedCount > 0 && (
                <p className="text-center font-mono text-xs text-cult-text-dim mt-2">
                  已搜索 {searchedCount} 次
                  {searchedCount >= 10 && (
                    <span className="text-cult-red-bright/70 ml-2">
                      · 深入调查中……
                    </span>
                  )}
                </p>
              )}
              <p className="text-center font-mono text-[10px] text-cult-text-dim/40 mt-1">
                Ctrl+K 快速聚焦搜索
              </p>
            </motion.div>
          </div>

          {/* ---- 结果 / 空状态区域 ---- */}
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            <AnimatePresence mode="wait">
              {/* 有搜索结果 */}
              {currentResult ? (
                <motion.div
                  key={currentResultKey}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-3xl mx-auto"
                >
                  {/* 结果头部 */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-cult-text-dim">
                          搜索结果
                        </span>
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded-full border ${TYPE_COLORS[currentResult.type]}`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {(() => {
                              const Icon = TYPE_ICONS[currentResult.type];
                              return <Icon className="w-3 h-3" />;
                            })()}
                            {TYPE_LABELS[currentResult.type]}
                          </span>
                        </span>
                      </div>
                      <h2 className="font-mono text-base text-cult-text-bright truncate">
                        {currentResult.title}
                      </h2>
                      {currentResult.meta && (
                        <p className="font-mono text-xs text-cult-text-dim mt-0.5">
                          {currentResult.meta}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={clearCurrentResult}
                      className="shrink-0 p-1.5 rounded border border-cult-border text-cult-text-dim hover:text-cult-text hover:border-cult-red/30 transition-colors ml-3"
                      title="返回"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 结果内容 */}
                  <div className="bg-cult-surface border border-cult-border rounded-lg shadow-lg overflow-hidden">
                    <ResultRenderer
                      result={currentResult}
                      isDecrypted={isDecrypted}
                      isAdminLoggedIn={isAdminLoggedIn}
                      onDecrypt={handleDecrypt}
                      onLogin={handleLogin}
                      onClueClick={handleClueClick}
                    />
                  </div>
                </motion.div>
              ) : searchHistory.length > 0 && !currentResultKey ? (
                /* 有搜索历史但当前无结果展示（刚清除了当前结果） */
                <motion.div
                  key="back-to-search"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-center"
                >
                  <Search className="w-12 h-12 text-cult-text-dim/20 mb-4" />
                  <p className="font-mono text-sm text-cult-text-dim mb-2">
                    已搜索 {searchedCount} 次
                  </p>
                  <p className="font-mono text-xs text-cult-text-dim/50">
                    从左侧历史记录中选择关键词重新查看结果
                  </p>
                </motion.div>
              ) : (
                /* 空状态：尚未搜索 */
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Search className="w-16 h-16 text-cult-red-bright/20 mb-6" />
                  </motion.div>

                  <h2 className="font-mono text-lg text-cult-text-bright mb-3">
                    输入关键词开始调查
                  </h2>

                  <p className="font-mono text-sm text-cult-text-dim mb-6 max-w-md leading-relaxed">
                    苏静在失踪前留下了大量调查记录。
                    <br />
                    通过搜索她笔记中的关键词，还原她最后的轨迹。
                  </p>

                  {/* 初始提示关键词 */}
                  <div className="mb-4">
                    <p className="font-mono text-xs text-cult-text-dim/60 mb-2">
                      试试从她开始：
                    </p>
                    <motion.button
                      onClick={() => handleSearch("苏静")}
                      className="px-4 py-2 font-mono text-sm border border-cult-red/30 text-cult-red-bright bg-cult-red/5 rounded-lg hover:bg-cult-red/10 hover:border-cult-red/50 transition-all"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      🔍 苏静
                    </motion.button>
                  </div>

                  <p className="font-mono text-xs text-cult-text-dim/40 mt-4">
                    每一条搜索结果都可能包含新的线索关键词。
                    <br />
                    线索会以金色标签形式出现在结果底部。
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
