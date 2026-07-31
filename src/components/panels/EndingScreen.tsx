import { motion } from "framer-motion";
import { useGameStore } from "@/store/useGameStore";
import { GlitchText } from "@/components/ui/GlitchText";
import { NoiseOverlay, ScanLines, VignetteOverlay } from "@/components/effects/BackgroundEffects";

export function EndingScreen() {
  const resetGame = useGameStore((s) => s.resetGame);
  const progress = useGameStore((s) => s.progress);

  return (
    <div className="h-full w-full bg-black flex items-center justify-center relative overflow-hidden">
      <NoiseOverlay />
      <ScanLines />
      <VignetteOverlay />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        className="text-center max-w-lg px-8"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1.5 }}
          className="mb-8"
        >
          <GlitchText
            text="调查结束"
            className="font-display text-3xl text-cult-red-bright"
            active={true}
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="font-mono text-sm text-cult-text leading-relaxed mb-6"
        >
          你已收集到所有可用的证据。
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="font-mono text-sm text-cult-text-dim leading-relaxed mb-8"
        >
          林深的最后坐标已记录。归墟会的存在已得到证实。相关证据已移交有关部门。
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          className="mb-8"
        >
          <div className="inline-block px-4 py-2 border border-cult-red/50 rounded font-mono text-sm text-cult-red-bright">
            调查完成度：{progress}%
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 4 }}
          className="font-mono text-xs text-cult-text-dim/60 mb-6"
        >
          案件状态：待进一步调查
          <br />
          失踪人员：林深 —— 状态未明
        </motion.p>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 4.5 }}
          onClick={resetGame}
          className="btn-cult text-sm px-6 py-2"
        >
          重新开始
        </motion.button>
      </motion.div>
    </div>
  );
}
