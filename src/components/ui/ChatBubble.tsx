import { motion } from "framer-motion";
import { Image, Mic } from "lucide-react";
import type { ChatMessage } from "@/types/game";

interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function ChatBubble({ message, isOwn }: ChatBubbleProps) {
  if (message.type === "deleted") {
    return (
      <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
        <div className="max-w-[75%] px-3 py-2 border border-dashed border-cult-text-dim/30 rounded-lg">
          <span className="text-xs text-cult-text-dim/50 italic">此消息已被删除</span>
        </div>
      </div>
    );
  }

  if (message.type === "image") {
    return (
      <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
        <div className={`max-w-[65%] rounded-lg overflow-hidden border ${isOwn ? "border-cult-gold/30" : "border-cult-border"}`}>
          <img
            src={message.imageUrl}
            alt="聊天图片"
            className="w-full h-auto max-h-48 object-cover"
            loading="lazy"
          />
          {message.content && (
            <div className={`px-3 py-1.5 text-xs font-mono ${isOwn ? "bg-cult-gold/10 text-cult-gold" : "bg-cult-border/30 text-cult-text-dim"}`}>
              <div className="flex items-center gap-1">
                <Image size={12} />
                <span>{message.content}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (message.type === "voice") {
    return (
      <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
        <div className={`max-w-[75%] px-3 py-2 rounded-lg ${isOwn ? "bg-cult-gold/10 border border-cult-gold/30" : "bg-cult-border/30 border border-cult-border"}`}>
          <div className="flex items-center gap-2 text-xs font-mono">
            <Mic size={14} className={isOwn ? "text-cult-gold" : "text-cult-text-dim"} />
            <span className={isOwn ? "text-cult-gold" : "text-cult-text-dim"}>
              语音消息 {message.content}
            </span>
          </div>
          {message.voiceTranscript && (
            <p className="mt-1 text-xs text-cult-text font-mono leading-relaxed">{message.voiceTranscript}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}
    >
      <div
        className={`max-w-[75%] px-3 py-2 rounded-lg text-sm font-mono leading-relaxed
          ${isOwn
            ? "bg-cult-gold/10 text-cult-gold border border-cult-gold/30 rounded-br-sm"
            : "bg-cult-border/30 text-cult-text border border-cult-border rounded-bl-sm"
          }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}
