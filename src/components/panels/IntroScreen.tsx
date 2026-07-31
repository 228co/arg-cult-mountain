import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/useGameStore";
import { GlitchText } from "@/components/ui/GlitchText";
import { NoiseOverlay, ScanLines, VignetteOverlay } from "@/components/effects/BackgroundEffects";

export function IntroScreen() {
  const dismissIntro = useGameStore((s) => s.dismissIntro);
  const [phase, setPhase] = useState<"loading" | "warning" | "ready">("loading");
  const [text, setText] = useState("");

  const fullText = "正在恢复设备数据……\n数据源：[林深] 手机存储\n加密状态：已破解\n恢复进度：";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < fullText.length) {
        setText(fullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        setTimeout(() => setPhase("warning"), 1000);
      }
    }, 40);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase === "warning") {
      const timer = setTimeout(() => setPhase("ready"), 3000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  return (
    <div className="h-full w-full bg-black flex items-center justify-center relative overflow-hidden">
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
            className="font-mono text-cult-text text-sm leading-relaxed whitespace-pre-wrap max-w-md"
          >
            <div className="text-cult-text-dim mb-4 text-xs">
              [系统日志] DATA_RECOVERY_TOOL v3.7.2
            </div>
            {text}
            <span className="cursor-blink" />
            <div className="mt-4 text-cult-text-dim text-xs">
              {text.length >= fullText.length && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: 3 }}
                >
                  100% —— 恢复完成
                </motion.span>
              )}
            </div>
            <div className="mt-3 w-full h-1 bg-cult-border rounded overflow-hidden">
              <motion.div
                className="h-full bg-cult-red-bright"
                initial={{ width: "0%" }}
                animate={{ width: text.length >= fullText.length ? "100%" : `${(text.length / fullText.length) * 100}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </motion.div>
        )}

        {phase === "warning" && (
          <motion.div
            key="warning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center max-w-lg px-8"
          >
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: 2 }}
              className="mb-6"
            >
              <GlitchText
                text="⚠ 警告 ⚠"
                className="font-mono text-2xl text-cult-red-bright"
              />
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="font-mono text-sm text-cult-text-dim leading-relaxed mb-4"
            >
              以下数据来自失踪人员 [林深] 的个人设备。
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="font-mono text-sm text-cult-red-bright/80 leading-relaxed mb-4"
            >
              部分内容可能令人不安。请谨慎浏览。
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="font-mono text-xs text-cult-text-dim/60"
            >
              案件编号：QX-2024-0917
              <br />
              数据恢复单位：省公安厅技术科
            </motion.p>
          </motion.div>
        )}

        {phase === "ready" && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="font-display text-2xl text-cult-text-bright mb-6"
            >
              归 墟
            </motion.p>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-mono text-xs text-cult-text-dim mb-8"
            >
              青云山失踪事件调查
            </motion.p>
            <motion.button
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
              onClick={dismissIntro}
              className="btn-cult text-sm px-8 py-3"
            >
              进入调查
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
