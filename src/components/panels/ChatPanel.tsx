import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Lock, Paperclip, Send } from "lucide-react";
import { contacts } from "@/data/chats";
import type { Contact } from "@/types/game";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { useGameStore } from "@/store/useGameStore";
import { usePanelStore } from "@/store/usePanelStore";

export function ChatPanel() {
  const { readMessages, readMessage, unlockItem, checkAndUnlock, gamePhase, unlockedItems } = useGameStore();
  // unlockItem / gamePhase 预留给后续交互逻辑使用
  void unlockItem;
  void gamePhase;
  const { chatContactId, openChatWithContact } = usePanelStore();

  const [revealedMessages, setRevealedMessages] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // ========== 联系人过滤 ==========
  const visibleContacts = useMemo(() => {
    return contacts.filter((c) => {
      // unlockCondition 为 undefined/null → 始终可见
      if (!c.unlockCondition) return true;
      // unlockCondition 已满足 → 可见
      if (unlockedItems.includes(c.unlockCondition)) return true;
      // 未知联系人即使未解锁也显示（锁定状态）
      if (c.isUnknown) return true;
      return false;
    });
  }, [unlockedItems]);

  // 当前选中的联系人（匹配 chatContactId）
  const selectedContact = useMemo(() => {
    return visibleContacts.find((c) => c.id === chatContactId) ?? null;
  }, [visibleContacts, chatContactId]);

  // 判断联系人是否已解锁
  const isContactUnlocked = (contact: Contact): boolean => {
    if (!contact.unlockCondition) return true;
    return unlockedItems.includes(contact.unlockCondition);
  };

  // 点击联系人
  const handleContactClick = (contact: Contact) => {
    if (!isContactUnlocked(contact)) return;
    openChatWithContact(contact.id);
  };

  // ========== 消息可见性过滤 ==========
  const visibleMessages = useMemo(() => {
    if (!selectedContact) return [];
    return selectedContact.messages.filter((msg) => {
      // 隐藏消息：只有 unlockCondition 在 unlockedItems 中才显示
      if (msg.isHidden) {
        if (!msg.unlockCondition) return false;
        return unlockedItems.includes(msg.unlockCondition);
      }
      return true;
    });
  }, [selectedContact, unlockedItems]);

  // ========== 已删除消息点击揭示 ==========
  const handleRevealDeleted = (msgId: string) => {
    setRevealedMessages((prev) => {
      const next = new Set(prev);
      next.add(msgId);
      return next;
    });
  };

  // 判断消息内容是否可见（已删除消息需要点击揭示）
  const isMessageRevealed = (msgId: string): boolean => {
    return revealedMessages.has(msgId);
  };

  // ========== 记录已读 & 检查解锁 ==========
  useEffect(() => {
    if (!selectedContact) return;

    // 记录所有可见消息为已读
    visibleMessages.forEach((msg) => {
      readMessage(msg.id);
    });

    // 触发解锁检测
    checkAndUnlock();
  }, [visibleMessages, selectedContact, readMessages, checkAndUnlock]);

  // ========== 滚动到底部 ==========
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleMessages]);

  // ========== 获取最后一条消息预览 ==========
  const getLastMessagePreview = (contact: Contact): string => {
    const msgs = contact.messages;
    if (msgs.length === 0) return "";
    const last = msgs[msgs.length - 1];
    if (last.type === "image") return "[图片]";
    if (last.type === "voice") return "[语音]";
    if (last.type === "deleted") return "[消息已删除]";
    return last.content.length > 20 ? last.content.slice(0, 20) + "…" : last.content;
  };

  // ========== 渲染 ==========
  return (
    <div className="h-full flex bg-cult-bg overflow-hidden">
      {/* ===== 左侧联系人列表 ===== */}
      <div className="w-[220px] flex-shrink-0 border-r border-cult-border bg-cult-surface flex flex-col">
        {/* 标题 */}
        <div className="px-4 py-3 border-b border-cult-border">
          <h2 className="text-xs font-mono text-cult-text-dim uppercase tracking-wider">
            消息列表
          </h2>
        </div>

        {/* 联系人列表 */}
        <div className="flex-1 overflow-y-auto">
          {visibleContacts.map((contact) => {
            const unlocked = isContactUnlocked(contact);
            const isSelected = selectedContact?.id === contact.id;

            return (
              <motion.button
                key={contact.id}
                onClick={() => handleContactClick(contact)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`w-full text-left px-4 py-3 border-b border-cult-border/50 transition-colors
                  ${isSelected
                    ? "bg-cult-red/10 border-l-2 border-l-cult-red"
                    : "border-l-2 border-l-transparent hover:bg-cult-border/30"
                  }
                  ${!unlocked ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
                `}
              >
                <div className="flex items-center gap-2">
                  {/* 头像 */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-mono text-xs
                    ${unlocked ? "bg-cult-border text-cult-text" : "bg-cult-border/50 text-cult-text-dim"}
                  `}>
                    {unlocked ? contact.name.charAt(0) : "?"}
                  </div>

                  {/* 名称 + 预览 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-mono truncate ${unlocked ? "text-cult-text-bright" : "text-cult-text-dim"}`}>
                        {contact.isUnknown && !unlocked ? "未知联系人" : contact.name}
                      </span>
                      {contact.isUnknown && !unlocked && (
                        <Lock size={10} className="text-cult-text-dim flex-shrink-0" />
                      )}
                    </div>
                    {unlocked && (
                      <p className="text-[10px] font-mono text-cult-text-dim truncate mt-0.5">
                        {getLastMessagePreview(contact)}
                      </p>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}

          {visibleContacts.length === 0 && (
            <div className="px-4 py-8 text-center text-xs font-mono text-cult-text-dim/50">
              暂无联系人
            </div>
          )}
        </div>
      </div>

      {/* ===== 右侧聊天区域 ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedContact ? (
          <>
            {/* 聊天头部 */}
            <div className="px-4 py-3 border-b border-cult-border bg-cult-surface flex items-center gap-3 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-cult-border flex items-center justify-center font-mono text-xs text-cult-text">
                {selectedContact.name.charAt(0)}
              </div>
              <div>
                <span className="text-sm font-mono text-cult-text-bright">
                  {selectedContact.name}
                </span>
              </div>
            </div>

            {/* 消息列表 */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto px-4 py-3"
            >
              {visibleMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-xs font-mono text-cult-text-dim/50">
                  暂无消息
                </div>
              ) : (
                visibleMessages.map((msg) => {
                  const isOwn = msg.senderId === "lin_shen";

                  // 已删除消息：已揭示则显示原文，否则可点击揭示
                  if (msg.type === "deleted") {
                    const revealed = isMessageRevealed(msg.id);
                    const canReveal = msg.unlockCondition
                      ? unlockedItems.includes(msg.unlockCondition)
                      : true;

                    if (revealed && canReveal) {
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}
                        >
                          <div className={`max-w-[75%] px-3 py-2 rounded-lg text-sm font-mono leading-relaxed
                            ${isOwn
                              ? "bg-cult-gold/10 text-cult-gold border border-cult-gold/30 rounded-br-sm"
                              : "bg-cult-border/30 text-cult-text border border-cult-border rounded-bl-sm"
                            }`}
                          >
                            {msg.content}
                          </div>
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}
                      >
                        <div
                          onClick={() => canReveal && handleRevealDeleted(msg.id)}
                          className={`max-w-[75%] px-3 py-2 border border-dashed rounded-lg text-xs font-mono
                            ${canReveal
                              ? "border-cult-text-dim/30 text-cult-text-dim/60 cursor-pointer hover:border-cult-red/50 hover:text-cult-red-bright transition-colors"
                              : "border-cult-text-dim/20 text-cult-text-dim/40 cursor-not-allowed"
                            }`}
                        >
                          此消息已被删除
                        </div>
                      </motion.div>
                    );
                  }

                  // 普通消息（包括 image、voice），由 ChatBubble 渲染
                  return <ChatBubble key={msg.id} message={msg} isOwn={isOwn} />;
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* 底部输入栏（禁用态） */}
            <div className="px-4 py-3 border-t border-cult-border bg-cult-surface flex items-center gap-3 flex-shrink-0">
              <button
                disabled
                className="text-cult-text-dim/30 p-1 cursor-not-allowed"
              >
                <Paperclip size={18} />
              </button>
              <div className="flex-1 px-3 py-2 bg-cult-bg border border-cult-border rounded text-xs font-mono text-cult-text-dim/30 cursor-not-allowed">
                输入消息...
              </div>
              <button
                disabled
                className="text-cult-text-dim/30 p-1 cursor-not-allowed"
              >
                <Send size={18} />
              </button>
            </div>
          </>
        ) : (
          /* 未选择联系人时的空状态 */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full border border-cult-border/50 flex items-center justify-center mx-auto mb-4">
                <Lock size={24} className="text-cult-text-dim/30" />
              </div>
              <p className="text-xs font-mono text-cult-text-dim/50">
                选择一个联系人开始查看对话
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
