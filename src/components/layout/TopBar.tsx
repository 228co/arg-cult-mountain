import { ProgressBar } from "@/components/ui/ProgressBar";
import { useGameStore } from "@/store/useGameStore";
import { Signal, SignalLow, SignalZero, Battery, BatteryWarning } from "lucide-react";
import { useState, useEffect } from "react";

export function TopBar() {
  const progress = useGameStore((s) => s.progress);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const [glitchTrigger, setGlitchTrigger] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.2) {
        setGlitchTrigger(true);
        setTimeout(() => setGlitchTrigger(false), 200);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const SignalIcon = gamePhase === "phase2" ? SignalLow : gamePhase === "phase3" ? SignalZero : Signal;
  const BatteryIcon = gamePhase === "phase3" ? BatteryWarning : Battery;

  return (
    <div className={`h-12 flex items-center gap-4 px-4 border-b border-cult-border bg-cult-bg/80 backdrop-blur-sm transition-all ${glitchTrigger ? "translate-x-[1px] opacity-90" : ""}`}>
      {/* Phone status */}
      <div className="flex items-center gap-3 text-cult-text-dim">
        <span className="font-mono text-[10px]">09:41</span>
        <div className="flex items-center gap-0.5">
          <SignalIcon size={14} className={gamePhase === "phase3" ? "text-cult-red-bright" : ""} />
          <BatteryIcon size={14} className={gamePhase === "phase3" ? "text-cult-red-bright" : ""} />
        </div>
      </div>

      {/* Separator */}
      <div className="w-px h-4 bg-cult-border" />

      {/* Game title */}
      <span className="font-display text-sm text-cult-text-dim hidden md:block">
        归墟 — 青云山失踪事件调查
      </span>

      {/* Progress */}
      <div className="flex-1 max-w-xs ml-auto">
        <ProgressBar progress={progress} />
      </div>
    </div>
  );
}
