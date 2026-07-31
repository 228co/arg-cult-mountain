import { useState } from "react";
import SearchEngine from "@/components/SearchEngine";
import BullyingEngine from "@/scenes/bullying/BullyingEngine";

type Scenario = "home" | "tea" | "bullying";

export default function App() {
  const [scenario, setScenario] = useState<Scenario>("home");

  if (scenario === "tea") return <SearchEngine />;
  if (scenario === "bullying") return <BullyingEngine onBack={() => setScenario("home")} />;

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-8" style={{ background: "#0a0a0a" }}>
      <h1 className="text-2xl font-bold mb-2" style={{ color: "#ccc" }}>ARG 互动叙事</h1>
      <p className="text-xs mb-10" style={{ color: "#555" }}>选择一个场景开始体验</p>

      <div className="flex flex-col gap-4 w-full max-w-sm">
        <button
          onClick={() => setScenario("tea")}
          className="w-full text-left px-6 py-4 rounded transition-all hover:brightness-110"
          style={{ background: "rgba(92,138,73,0.1)", border: "1px solid rgba(92,138,73,0.2)" }}
        >
          <div className="text-sm font-bold mb-1" style={{ color: "#a3b18a" }}>雾隐茶馆</div>
          <div className="text-xs" style={{ color: "#555" }}>站内搜索引擎 · 调查档案</div>
        </button>

        <button
          onClick={() => setScenario("bullying")}
          className="w-full text-left px-6 py-4 rounded transition-all hover:brightness-110"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="text-sm font-bold mb-1" style={{ color: "#999" }}>育德实验中学</div>
          <div className="text-xs" style={{ color: "#555" }}>匿名论坛存档 · 校园叙事</div>
        </button>
      </div>
    </div>
  );
}
