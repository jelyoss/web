"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bot, ExternalLink, Send, Sparkles, User, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

interface QuickAction {
  label: string;
  href?: string;
  action?: "coaching" | "tdee" | "store";
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  quickActions?: QuickAction[];
}

const SUGGESTED_PROMPTS = [
  "Tư vấn gói Coaching 1-1",
  "Giá Whey & Creatine?",
  "Cách tính TDEE & Macro",
  "Liên hệ Facebook & Gmail",
];

const INITIAL_MESSAGE: ChatItem = {
  id: "welcome",
  role: "assistant",
  model: "jelyos-mini-v1",
  content:
    "Xin chào! Mình là trợ lý AI mô hình nhỏ của JELYOS COACHING. Bạn cần tư vấn về gói tập, TDEE/Macro, Supplements hay liên hệ trực tiếp với Coach Nguyễn Trung Hậu?",
  quickActions: [
    { label: "Facebook Coach", href: "https://www.facebook.com/hau.hau.56884761" },
    { label: "Gmail: taoiulmht@gmail.com", href: "mailto:taoiulmht@gmail.com" },
  ],
};

export function ChatbotDrawer() {
  const {
    isChatOpen,
    setChatOpen,
    openCoachingModal,
    setTdeeOpen,
    triggerSupplementTransition,
  } = useApp();

  const [messages, setMessages] = useState<ChatItem[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isChatOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  useEffect(() => {
    if (!isChatOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isChatOpen, setChatOpen]);

  if (!isChatOpen) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatItem = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        model?: string;
        quickActions?: QuickAction[];
        error?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          model: data.model ?? "jelyos-mini-v1",
          content:
            data.reply ||
            data.error ||
            "Xin lỗi, hệ thống đang bận. Bạn có thể nhắn trực tiếp qua Facebook hoặc Gmail taoiulmht@gmail.com nhé!",
          quickActions: data.quickActions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          model: "jelyos-mini-v1",
          content:
            "Kết nối tạm gián đoạn. Bạn có thể nhắn trực tiếp qua Facebook Coach Hậu hoặc gửi Gmail về taoiulmht@gmail.com.",
          quickActions: [
            {
              label: "Mở Facebook",
              href: "https://www.facebook.com/hau.hau.56884761",
            },
            { label: "Gửi Gmail", href: "mailto:taoiulmht@gmail.com" },
          ],
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickAction = (act: QuickAction) => {
    if (act.action === "coaching") {
      setChatOpen(false);
      openCoachingModal();
      return;
    }
    if (act.action === "tdee") {
      setChatOpen(false);
      setTdeeOpen(true);
      return;
    }
    if (act.action === "store") {
      setChatOpen(false);
      triggerSupplementTransition("store");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Chat với Chatbot JELYOS"
      onClick={() => setChatOpen(false)}
    >
      <div
        className="flex h-[82vh] max-h-[640px] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#141615] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0D0F0E] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold tracking-wide text-white uppercase">
                  JELYOS Chatbot
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#D1D5DB]">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Mini AI
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Tư vấn tự động 24/7 · Coaching &amp; Supplements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChatOpen(false)}
            aria-label="Đóng hộp chat"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#141615] text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}

                <div
                  className={`max-w-[82%] space-y-2 rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? "bg-white text-[#0D0F0E]"
                      : "border border-white/10 bg-[#0D0F0E] text-white"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  {!isUser && msg.quickActions && msg.quickActions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.quickActions.map((act) =>
                        act.href ? (
                          <a
                            key={act.label}
                            href={act.href}
                            target={act.href.startsWith("http") ? "_blank" : undefined}
                            rel={act.href.startsWith("http") ? "noreferrer" : undefined}
                            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white hover:text-[#0D0F0E]"
                          >
                            <span>{act.label}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => handleQuickAction(act)}
                            className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white hover:text-[#0D0F0E]"
                          >
                            {act.label}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>

                {isUser && (
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2.5 text-xs text-[#9CA3AF]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="rounded-2xl border border-white/10 bg-[#0D0F0E] px-4 py-2.5">
                Đang trả lời...
              </span>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#0D0F0E]/60 px-4 py-2.5">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={isSending}
              className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#D1D5DB] transition-colors hover:border-white/40 hover:text-white disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-[#0D0F0E] p-3"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi về tập luyện, gói Coaching, Whey..."
            className="min-h-[42px] flex-1 rounded-xl border border-white/15 bg-[#141615] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Gửi tin nhắn"
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
