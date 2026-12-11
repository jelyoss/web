"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Database,
  Bot,
  User as UserIcon,
  ScanLine,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { PhysiqueAnalyzerPanel } from "@/components/PhysiqueAnalyzerPanel";
import {
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_SNAPPY,
  useTactileMotion,
} from "@/components/motion";

interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  toolsUsed?: string[];
  model?: string;
}

const TOOL_BADGE_NAMES: Record<string, string> = {
  getProductsAndStock: "Kho & Sản phẩm",
  getOrdersSummary: "Đơn hàng & Doanh thu",
  getCoachingPackages: "Gói Coaching",
};

function getContextualPrompts(pathname: string): string[] {
  if (pathname.startsWith("/admin")) {
    return [
      "Kiểm tra hàng sắp hết",
      "Tóm tắt đơn hàng mới",
      "Thống kê doanh thu hiện tại",
      "Danh sách gói Coaching",
    ];
  }
  if (pathname.startsWith("/dashboard")) {
    return [
      "Kiểm tra đơn hàng của tôi",
      "Gợi ý gói Coaching phù hợp",
      "Tư vấn Whey & Creatine",
      "Kiểm tra hàng sắp hết",
    ];
  }
  if (pathname.startsWith("/store") || pathname.startsWith("/shop")) {
    return [
      "Tư vấn Whey & Creatine",
      "Sản phẩm nào đang khuyến mãi?",
      "Kiểm tra hàng sắp hết",
      "Gợi ý gói Coaching phù hợp",
    ];
  }
  return [
    "Tư vấn Whey & Creatine",
    "Gợi ý gói Coaching phù hợp",
    "So sánh 3 gói Coaching 1-1",
    "Sản phẩm nào đang sẵn hàng?",
  ];
}

function createWelcomeMessage(pathname: string): AssistantMessage {
  const isAdmin = pathname.startsWith("/admin");
  return {
    id: "assistant-welcome",
    role: "assistant",
    content: isAdmin
      ? "Xin chào Coach! Mình là **Jelyos AI Assistant**. Bạn cần kiểm tra mặt hàng sắp hết tồn kho, tóm tắt đơn hàng mới hay thống kê doanh thu?"
      : "Xin chào! Mình là **Jelyos AI Assistant** — trợ lý cửa hàng Supplements & Coaching 1-1 của Coach Nguyễn Trung Hậu. Bạn muốn tư vấn Whey/Creatine hay chọn gói Coaching phù hợp?",
  };
}

/**
 * Animated Thinking Sphere orbital indicator while Gemini processes / executes Prisma tools.
 */
function ThinkingSphere({ statusLabel }: { statusLabel: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0D0F0E] px-3.5 py-2.5 text-xs text-[#D1D5DB]">
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.85, 1.35, 0.85], opacity: [0.3, 0.85, 0.3] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full border border-white/40"
        />
        <motion.span
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0.5 rounded-full border border-transparent border-t-white/90"
        />
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.75, 1.15, 0.75] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
        />
      </span>
      <span className="font-medium">{statusLabel}</span>
    </div>
  );
}

/**
 * Lightweight safe inline renderer for headings (###), bullets (* / -), bold (**text**), and links ([label](url)).
 */
function renderInlineTokens(line: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = line.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
    if (linkMatch) {
      return (
        <a
          key={`${keyPrefix}-a-${idx}`}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="font-semibold underline underline-offset-2 hover:opacity-80"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 break-words">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
          const cleanHeading = trimmed.replace(/^#{2,3}\s+/, "");
          return (
            <p key={idx} className="pt-1 text-xs font-extrabold tracking-wide uppercase">
              {renderInlineTokens(cleanHeading, `h-${idx}`)}
            </p>
          );
        }

        if (/^[-*•]\s+/.test(trimmed)) {
          const itemText = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
              <span>{renderInlineTokens(itemText, `li-${idx}`)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineTokens(rawLine, `p-${idx}`)}</p>;
      })}
    </div>
  );
}

type AiHubTab = "assistant" | "physique";

export function StoreAssistantWidget() {
  const pathname = usePathname() || "/";
  const { isChatOpen, isCartOpen } = useApp();
  const { reduced } = useTactileMotion();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AiHubTab>("assistant");
  const [physiqueResetKey, setPhysiqueResetKey] = useState(0);
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    createWelcomeMessage(pathname),
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [thinkingStatus, setThinkingStatus] = useState<string>(
    "AI đang suy nghĩ..."
  );

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const msgCounterRef = useRef(1);

  const quickPrompts = useMemo(() => getContextualPrompts(pathname), [pathname]);

  // Auto-focus chat input when opening Assistant tab
  useEffect(() => {
    if (!open || activeTab !== "assistant") return;
    const t = setTimeout(() => inputRef.current?.focus(), 140);
    return () => clearTimeout(t);
  }, [open, activeTab]);

  // Close panel on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Auto-scroll messages as stream tokens arrive
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isStreaming, thinkingStatus]);

  // Hide floating launcher when full ChatbotDrawer or CartDrawer is open
  if (isChatOpen || isCartOpen) return null;

  const resetChat = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([createWelcomeMessage(pathname)]);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const userId = `u-${msgCounterRef.current++}`;
    const assistantId = `a-${msgCounterRef.current++}`;

    const userMessage: AssistantMessage = {
      id: userId,
      role: "user",
      content: trimmed,
    };

    const historyForApi = [...messages, userMessage]
      .filter((m) => m.id !== "assistant-welcome")
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);
    setInput("");
    setIsStreaming(true);
    setThinkingStatus("AI đang phân tích yêu cầu...");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/store-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi,
          pathname,
        }),
      });

      if (!res.ok || !res.body) {
        let errText = "Không thể kết nối trợ lý AI lúc này.";
        try {
          const json = (await res.json()) as { error?: string };
          if (json.error) errText = json.error;
        } catch {
          // ignore parse error
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: errText, streaming: false }
              : m
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedAnyText = false;
      let usedTools: string[] = [];
      let usedModel: string | undefined;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const clean = line.trim();
          if (!clean) continue;
          try {
            const evt = JSON.parse(clean) as {
              type: string;
              text?: string;
              label?: string;
              message?: string;
              toolsUsed?: string[];
              model?: string;
            };

            if (evt.type === "status" && evt.label) {
              setThinkingStatus(evt.label);
            } else if (evt.type === "delta" && evt.text) {
              const deltaText = evt.text;
              receivedAnyText = true;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + deltaText, streaming: true }
                    : m
                )
              );
            } else if (evt.type === "meta") {
              usedTools = evt.toolsUsed ?? [];
              usedModel = evt.model;
            } else if (evt.type === "error" && evt.message) {
              const errMsg = evt.message;
              receivedAnyText = true;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: errMsg, streaming: false }
                    : m
                )
              );
            }
          } catch {
            // Skip malformed partial chunk
          }
        }
      }

      const finalTools = [...usedTools];
      const finalModel = usedModel;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: receivedAnyText
                  ? m.content
                  : "Mình đã xử lý xong nhưng chưa có nội dung phản hồi. Bạn thử hỏi lại cụ thể hơn nhé!",
                streaming: false,
                toolsUsed: finalTools,
                model: finalModel,
              }
            : m
        )
      );
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "Kết nối tạm gián đoạn. Bạn có thể thử lại hoặc nhắn trực tiếp Coach qua Gmail taoiulmht@gmail.com.",
                streaming: false,
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <>
      {/* Floating Compact AI Trigger Pill — cleanly positioned beside GooQuickMenu, never overlaps Left Dock */}
      <div className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+60px)] right-3 z-40 sm:right-4 lg:bottom-6 lg:right-[84px]">
        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Đóng Jelyos AI Assistant" : "Mở Jelyos AI Assistant"}
          whileHover={reduced ? undefined : { scale: 1.05, y: -2 }}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={SPRING_BOUNCY}
          className="group relative flex h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-[#141615]/92 px-4 text-xs font-semibold text-white shadow-[0_12px_32px_rgba(0,0,0,0.42)] backdrop-blur-xl transition-colors hover:border-white/40 focus-visible:outline-2 focus-visible:outline-white"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0D0F0E]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {!reduced && !open && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.55, 1], opacity: [0.55, 0, 0.55] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-0 rounded-full border border-white"
              />
            )}
          </span>
          <span className="hidden sm:inline">Trợ lý AI</span>
        </motion.button>
      </div>

      {/* Spring-Physics Floating Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.section
            key="jelyos-store-assistant-panel"
            data-assistant-surface="true"
            role="dialog"
            aria-modal="false"
            aria-label="Jelyos Store & Coaching AI Assistant"
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.92 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.93 }
            }
            transition={SPRING_MORPH}
            style={{ transformOrigin: "bottom right" }}
            className={`fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom)))] z-50 flex flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#141615] shadow-[0_24px_70px_rgba(0,0,0,0.68)] transition-[max-width,height] duration-300 ease-out sm:inset-x-auto sm:right-4 sm:bottom-[134px] sm:w-[calc(100vw-2rem)] lg:bottom-20 lg:right-6 ${
              activeTab === "physique"
                ? "h-[min(640px,calc(100dvh-1.5rem))] sm:h-[600px] sm:max-h-[calc(100dvh-160px)] sm:max-w-[468px] lg:max-h-[80vh]"
                : "h-[min(560px,calc(100dvh-1.5rem))] sm:h-[530px] sm:max-h-[calc(100dvh-160px)] sm:max-w-[405px] lg:max-h-[75vh]"
            }`}
          >
            {/* Header */}
            <div className="border-b border-white/10 bg-[#0D0F0E] px-4 pt-3.5 pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0D0F0E]">
                    {activeTab === "physique" ? (
                      <ScanLine className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-xs font-bold tracking-wider text-white uppercase">
                        Jelyos AI
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-semibold text-[#D1D5DB]">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {activeTab === "physique" ? "Lọc 18+" : "Live DB"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF]">
                      {activeTab === "physique"
                        ? "Phân tích hình thể qua ảnh AI Vision"
                        : pathname.startsWith("/admin")
                        ? "Chế độ Quản trị · Kho & Đơn hàng"
                        : "Tư vấn Supplements & Coaching 1-1"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeTab === "assistant") {
                        resetChat();
                      } else {
                        setPhysiqueResetKey((k) => k + 1);
                      }
                    }}
                    title={
                      activeTab === "assistant"
                        ? "Làm mới hội thoại"
                        : "Làm mới ảnh phân tích"
                    }
                    aria-label={
                      activeTab === "assistant"
                        ? "Làm mới hội thoại"
                        : "Làm mới ảnh phân tích"
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Đóng trợ lý AI"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 2-Tab Mode Switcher: 1. Trợ lý AI | 2. Phân tích hình thể */}
              <div
                role="tablist"
                aria-label="Chọn chức năng Jelyos AI"
                className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#141615] p-1"
              >
                {(
                  [
                    { id: "assistant", label: "Trợ lý AI", icon: Bot },
                    {
                      id: "physique",
                      label: "Phân tích hình thể",
                      icon: ScanLine,
                    },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      data-active-pill-text={isActive ? "true" : undefined}
                      className={`relative flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? "text-[#0D0F0E]"
                          : "text-[#9CA3AF] hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="jelyos-ai-hub-tab-pill"
                          transition={reduced ? { duration: 0.12 } : SPRING_MORPH}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-lg bg-white shadow-sm"
                        />
                      )}
                      <Icon
                        className="relative z-10 h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="relative z-10 whitespace-nowrap">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === "physique" ? (
              <PhysiqueAnalyzerPanel
                key={physiqueResetKey}
                onCloseWidget={() => setOpen(false)}
              />
            ) : (
              <>
                {/* Messages Thread */}
                <div
                  ref={listRef}
                  className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
                >
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const showThinking =
                  !isUser && msg.streaming && msg.content.length === 0;

                return (
                  <motion.div
                    key={msg.id}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRING_SNAPPY}
                    className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && (
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}

                    <div className="max-w-[84%] space-y-1.5">
                      {showThinking ? (
                        <ThinkingSphere statusLabel={thinkingStatus} />
                      ) : (
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                            isUser
                              ? "bg-white font-medium text-[#0D0F0E]"
                              : "border border-white/10 bg-[#0D0F0E] text-white"
                          }`}
                        >
                          <FormattedReply text={msg.content} />
                          {msg.streaming && (
                            <motion.span
                              aria-hidden="true"
                              animate={{ opacity: [1, 0, 1] }}
                              transition={{ duration: 0.85, repeat: Infinity }}
                              className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 rounded-xs bg-current align-baseline"
                            />
                          )}
                        </div>
                      )}

                      {/* Verified Database Tools Used Badges */}
                      {!isUser &&
                        !msg.streaming &&
                        msg.toolsUsed &&
                        msg.toolsUsed.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pl-1">
                            {msg.toolsUsed.map((t) => (
                              <span
                                key={t}
                                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-[#9CA3AF]"
                              >
                                <Database className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{TOOL_BADGE_NAMES[t] ?? t}</span>
                              </span>
                            ))}
                          </div>
                        )}
                    </div>

                    {isUser && (
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white">
                        <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Context-Aware Quick Prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#0D0F0E]/70 px-3 py-2">
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                onClick={() => setActiveTab("physique")}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0D0F0E] transition-opacity hover:opacity-90"
              >
                <ScanLine className="h-3 w-3" aria-hidden="true" />
                <span>Phân tích hình thể</span>
              </motion.button>
              {quickPrompts.map((prompt) => (
                <motion.button
                  key={prompt}
                  type="button"
                  disabled={isStreaming}
                  whileTap={reduced ? undefined : { scale: 0.94 }}
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#D1D5DB] transition-colors hover:border-white/40 hover:text-white disabled:opacity-45"
                >
                  {prompt}
                </motion.button>
              ))}
            </div>

            {/* Input Form */}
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
                disabled={isStreaming}
                placeholder={
                  pathname.startsWith("/admin")
                    ? "Hỏi tồn kho, đơn hàng, doanh thu..."
                    : "Hỏi Whey, Creatine hoặc chọn gói Coaching..."
                }
                className="min-h-[40px] flex-1 rounded-xl border border-white/15 bg-[#141615] px-3 text-xs text-white placeholder-[#6B7280] focus:border-white/50 focus:outline-none sm:text-sm"
              />
              <motion.button
                type="submit"
                disabled={isStreaming || !input.trim()}
                whileTap={reduced ? undefined : { scale: 0.92 }}
                aria-label="Gửi câu hỏi tới trợ lý AI"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
