interface ProgressBarProps {
  progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs text-cult-text-dim">调查进度</span>
      <div className="flex-1 h-2 bg-cult-bg border border-cult-border rounded overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cult-red to-cult-red-bright transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="font-mono text-xs text-cult-red-bright min-w-[36px] text-right">
        {progress}%
      </span>
    </div>
  );
}
