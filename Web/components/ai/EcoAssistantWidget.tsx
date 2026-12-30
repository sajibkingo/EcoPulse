"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  RotateCcw,
  Send,
  User,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "model",
  text: "Hi! I am EcoPulse AI, your Waste Management & Recycling Assistant. Ask me which waste category fits your items, how materials are recycled, or how to schedule a pickup.",
};

const QUICK_PROMPTS = [
  "Which category for old laptops & cables?",
  "How is plastic and glass recycled?",
  "How does the pickup & payment process work?",
  "Give me 3 waste reduction tips",
];

export function EcoAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError("");
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{ reply: string }>("/ai/chat", {
        method: "POST",
        requireAuth: false,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const aiMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        text: res.reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "EcoPulse AI is unavailable right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setError("");
    setInput("");
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 bottom-17 flex h-[520px] max-h-[78vh] w-[92vw] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:w-[400px]"
          >
            <div className="flex items-center justify-between border-b border-emerald-800/40 bg-emerald-950 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/eco-ai-anime.jpg"
                  alt="EcoPulse AI"
                  className="h-9 w-9 rounded-full border border-emerald-400/50 object-cover shadow-xs"
                />
                <div>
                  <p className="text-sm font-bold leading-none">EcoPulse AI</p>
                  <p className="mt-1 text-[11px] text-emerald-300/85">
                    Waste &amp; Recycling Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset conversation"
                  title="Reset chat"
                  className="rounded-lg p-1.5 text-emerald-200 transition-colors hover:bg-emerald-900 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Assistant"
                  className="rounded-lg p-1.5 text-emerald-200 transition-colors hover:bg-emerald-900 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4"
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    {isUser ? (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    ) : (
                      <img
                        src="/images/eco-ai-anime.jpg"
                        alt="EcoPulse AI"
                        className="h-7 w-7 shrink-0 rounded-full border border-emerald-500/40 object-cover"
                      />
                    )}

                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap",
                        isUser
                          ? "rounded-tr-xs bg-emerald-600 text-white"
                          : "rounded-tl-xs border border-border bg-card text-foreground shadow-2xs"
                      )}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {messages.length === 1 && !loading && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Suggested questions:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-2.5 py-1.5 text-left text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/15 dark:text-emerald-300"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/eco-ai-anime.jpg"
                    alt="EcoPulse AI"
                    className="h-7 w-7 rounded-full border border-emerald-500/40 object-cover"
                  />
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-xs border border-border bg-card px-3.5 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600" />
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border bg-card p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about recycling or pickups..."
                disabled={loading}
                className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-emerald-600 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open EcoPulse AI Assistant"
        className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-emerald-400/70 bg-emerald-950 text-white shadow-lg shadow-emerald-600/30 transition-colors hover:border-emerald-300"
      >
        {!open && (
          <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-25" />
        )}
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <img
            src="/images/eco-ai-anime.jpg"
            alt="EcoPulse AI"
            className="h-full w-full object-cover"
          />
        )}
      </motion.button>
    </div>
  );
}
