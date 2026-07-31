import { Lock } from "lucide-react";
import type { Note } from "@/types/game";

interface NoteViewerProps {
  note: Note;
  isUnlocked: boolean;
  onRevealRedacted?: () => void;
  redactedRevealed?: boolean;
}

function renderMarkdown(content: string): React.ReactNode {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, i) => {
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={i} className="font-display text-xl text-cult-text-bright mb-3 mt-4 first:mt-0">
          {line.replace("# ", "")}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="font-display text-base text-cult-gold mb-2 mt-4">
          {line.replace("## ", "")}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="font-display text-sm text-cult-red-bright mb-1 mt-3">
          {line.replace("### ", "")}
        </h3>
      );
    } else if (line.startsWith("- **")) {
      const match = line.match(/- \*\*(.+?)\*\*:?\s*(.*)/);
      if (match) {
        elements.push(
          <p key={i} className="font-mono text-sm text-cult-text ml-3 mb-1">
            <span className="text-cult-gold">- {match[1]}</span>: {match[2]}
          </p>
        );
      } else {
        elements.push(<p key={i} className="font-mono text-sm text-cult-text ml-3 mb-1">{line}</p>);
      }
    } else if (line.startsWith("- ")) {
      elements.push(
        <p key={i} className="font-mono text-sm text-cult-text-dim ml-3 mb-1">{line}</p>
      );
    } else if (line.startsWith("> ")) {
      elements.push(
        <blockquote key={i} className="border-l-2 border-cult-gold/50 pl-3 my-2 font-mono text-sm text-cult-gold italic">
          {line.replace("> ", "")}
        </blockquote>
      );
    } else if (line.startsWith("**") && line.includes("**") && !line.startsWith("**")) {
      const parts = line.split("**");
      elements.push(
        <p key={i} className="font-mono text-sm text-cult-text mb-1">
          <strong className="text-cult-text-bright">{parts[1]}</strong>
          {parts[2] || ""}
        </p>
      );
    } else if (line.trim() === "") {
      elements.push(<div key={i} className="h-2" />);
    } else {
      elements.push(
        <p key={i} className="font-mono text-sm text-cult-text mb-1 leading-relaxed">{line}</p>
      );
    }
  });

  return elements;
}

export function NoteViewer({ note, isUnlocked, onRevealRedacted, redactedRevealed }: NoteViewerProps) {
  if (!isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-cult-text-dim">
        <Lock size={32} />
        <p className="font-mono text-sm">此笔记已锁定</p>
        <p className="font-mono text-xs">继续调查以解锁此内容</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-cult-border">
        <div>
          <h2 className="font-display text-lg text-cult-text-bright">{note.title}</h2>
          <p className="font-mono text-xs text-cult-text-dim mt-0.5">{note.date}</p>
        </div>
      </div>
      <div className="font-mono text-sm text-cult-text leading-relaxed">
        {renderMarkdown(note.content)}
      </div>
      {note.redactedContent && (
        <div className="mt-4 pt-3 border-t border-cult-border">
          {redactedRevealed ? (
            <p className="font-mono text-sm text-cult-red-bright bg-cult-red/5 p-3 rounded border border-cult-red/20 leading-relaxed">
              {note.redactedContent}
            </p>
          ) : (
            <button onClick={onRevealRedacted} className="btn-cult text-xs">
              揭示隐藏内容
            </button>
          )}
        </div>
      )}
    </div>
  );
}
