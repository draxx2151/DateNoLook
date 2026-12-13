import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCheck, Sparkles } from "lucide-react";
import { formatMessageTimestamp } from "../../services/chatService";
import type { ChatMessage } from "../../types/chat";

interface ChatMessageListProps {
  messages: readonly ChatMessage[];
  isAnonymous: boolean;
  isTyping: boolean;
  peerDisplayName: string;
  sharedInterests: readonly string[];
}

export function ChatMessageList({
  messages,
  isAnonymous,
  isTyping,
  peerDisplayName,
  sharedInterests,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isTyping]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-3.5">
      {messages.length === 0 && !isTyping && (
        <div className="my-8 mx-auto max-w-sm rounded-2xl border border-dashed border-lavender-200 bg-lavender-50/45 p-5 text-center space-y-2">
          <Sparkles className="mx-auto h-5 w-5 text-lavender-600" />
          <p className="font-serif text-xl font-semibold text-ink-900">
            Start a thoughtful hello with {peerDisplayName}
          </p>
          <p className="text-xs leading-relaxed text-ink-500">
            {sharedInterests.length > 0
              ? `Try mentioning your shared interest in ${sharedInterests.join(" or ")}—mutual messages boost your campus compatibility.`
              : isAnonymous
              ? "Messages reset your 48-hour casual window while keeping both identities veiled."
              : "Every genuine message deepens your dynamic compatibility score."}
          </p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {messages.map((msg) => {
          const isSelf = msg.sender === "self";
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-col ${
                isSelf ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[82%] sm:max-w-[72%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs ${
                  isSelf
                    ? isAnonymous
                      ? "rounded-br-sm bg-gradient-to-br from-lavender-600 to-blush-500 text-white"
                      : "rounded-br-sm bg-lavender-600 text-white"
                    : isAnonymous
                    ? "rounded-bl-sm border border-lavender-200/80 bg-lavender-50/90 text-ink-900"
                    : "rounded-bl-sm border border-ink-200/80 bg-warm-white text-ink-900"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              </div>

              <div className="mt-1 flex items-center gap-1.5 px-1 text-[10px] text-ink-400 tabular-nums">
                <span>{formatMessageTimestamp(msg.timestamp)}</span>
                {isSelf && (
                  <span
                    className="inline-flex items-center gap-0.5"
                    aria-label={`Message ${msg.status}`}
                  >
                    {msg.status === "sent" && <Check className="h-3 w-3" />}
                    {msg.status === "delivered" && (
                      <CheckCheck className="h-3 w-3 text-ink-400" />
                    )}
                    {msg.status === "seen" && (
                      <CheckCheck className="h-3 w-3 text-lavender-600" />
                    )}
                    <span className="capitalize">{msg.status}</span>
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Typing Indicator */}
      <AnimatePresence>
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            aria-label={`${peerDisplayName} is typing`}
            className="flex items-start"
          >
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-lavender-200/80 bg-lavender-50/90 px-4 py-3">
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: dot * 0.16,
                    ease: "easeInOut",
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-lavender-600"
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={bottomRef} />
    </div>
  );
}
