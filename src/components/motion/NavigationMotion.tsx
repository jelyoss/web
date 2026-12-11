"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Bot,
  Calculator,
  Moon,
  Plus,
  Store,
  Sun,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import {
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_RUBBER,
  SPRING_SNAPPY,
  useTactileMotion,
} from "./presets";

/* ============================================================================
 * 1. RUBBER DOCK ITEM — macOS elastic magnification based on pointer proximity
 * ============================================================================ */
interface RubberDockItemProps {
  mouseAxis: MotionValue<number>;
  orientation?: "vertical" | "horizontal";
  label: string;
  active?: boolean;
  onHoverChange?: (label: string | null) => void;
  children: React.ReactNode;
}

export function RubberDockItem({
  mouseAxis,
  orientation = "vertical",
  label,
  active = false,
  onHoverChange,
  children,
}: RubberDockItemProps) {
  const { reduced } = useTactileMotion();
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseAxis, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || val === Infinity) return 200;
    const center =
      orientation === "vertical"
        ? rect.top + rect.height / 2
        : rect.left + rect.width / 2;
    return val - center;
  });

  const rawScale = useTransform(distance, [-110, 0, 110], [1, 1.32, 1]);
  const rawShift = useTransform(distance, [-110, 0, 110], [0, 5, 0]);
  const scale = useSpring(rawScale, { stiffness: 380, damping: 22, mass: 0.55 });
  const shift = useSpring(rawShift, { stiffness: 360, damping: 24, mass: 0.6 });

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => onHoverChange?.(label)}
      onMouseLeave={() => onHoverChange?.(null)}
      style={
        reduced
          ? undefined
          : orientation === "vertical"
          ? { scale, x: shift }
          : { scale, y: shift }
      }
      className="relative flex items-center justify-center will-change-transform"
    >
      {children}
      {active && (
        <motion.span
          layoutId="dock-active-indicator"
          transition={reduced ? { duration: 0.12 } : SPRING_MORPH}
          aria-hidden="true"
          className="pointer-events-none absolute -left-1.5 h-4 w-1 rounded-full bg-white"
        />
      )}
    </motion.div>
  );
}

/* ============================================================================
 * 2. MORPH TOOLTIP — Smooth shared-layout morphing tooltip for dock/menu items
 * ============================================================================ */
interface MorphTooltipProps {
  text: string | null;
  className?: string;
}

export function MorphTooltip({ text, className = "" }: MorphTooltipProps) {
  const { reduced } = useTactileMotion();

  return (
    <AnimatePresence>
      {text && (
        <motion.div
          key="morph-tooltip"
          layout
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: -6, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -6, scale: 0.9 }}
          transition={SPRING_SNAPPY}
          className={`pointer-events-none whitespace-nowrap rounded-xl border border-white/15 bg-[#141615]/95 px-3 py-1.5 text-xs font-semibold text-white shadow-xl backdrop-blur-xl ${className}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={text}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="inline-block"
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
 * 3. GOO QUICK MENU — Isolated SVG gooey liquid-morph quick actions
 * Separated into its own compositing layer (isolation: isolate) away from WebGL
 * ============================================================================ */
export function GooQuickMenu() {
  const {
    theme,
    toggleTheme,
    setChatOpen,
    setTdeeOpen,
    triggerSupplementTransition,
    isChatOpen,
    isCartOpen,
  } = useApp();
  const { reduced } = useTactileMotion();
  const [open, setOpen] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // Hide while Chatbot or Cart drawer occupies bottom-right area
  if (isChatOpen || isCartOpen) return null;

  const actions = [
    {
      id: "theme",
      label: theme === "dark" ? "Chế độ Sáng" : "Chế độ Tối",
      icon: theme === "dark" ? Sun : Moon,
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        toggleTheme(e);
        setOpen(false);
      },
    },
    {
      id: "tdee",
      label: "Tính TDEE nhanh",
      icon: Calculator,
      onClick: () => {
        setTdeeOpen(true);
        setOpen(false);
      },
    },
    {
      id: "store",
      label: "Cửa hàng Supplements",
      icon: Store,
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        setOpen(false);
        triggerSupplementTransition("store", e.currentTarget);
      },
    },
    {
      id: "chat",
      label: "Chat AI / Liên hệ nhanh",
      icon: Bot,
      onClick: () => {
        setChatOpen(true);
        setOpen(false);
      },
    },
  ];

  return (
    <div
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-40 flex flex-col items-end sm:right-4 lg:bottom-6 lg:right-6"
      style={{ isolation: "isolate" }}
    >
      {/* Hidden SVG Gooey Filter — isolated to only this tiny widget layer */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="jelyos-goo-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Morphing Tooltip hovering beside open bubble */}
      <div className="pointer-events-none absolute right-15 bottom-2 z-50">
        <MorphTooltip text={open ? hoveredLabel : null} />
      </div>

      {/* Liquid Gooey Visual Backdrop Layer (pure shapes for smooth droplet merge) */}
      <div className="relative flex flex-col items-center">
        {!reduced && (
          <div
            aria-hidden="true"
            style={{ filter: "url(#jelyos-goo-filter)" }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end"
          >
            {actions.map((act, idx) => (
              <motion.span
                key={`goo-blob-${act.id}`}
                animate={
                  open
                    ? { y: -(idx + 1) * 54, scale: 1, opacity: 1 }
                    : { y: 0, scale: 0.4, opacity: 0 }
                }
                transition={{
                  ...SPRING_RUBBER,
                  delay: open ? idx * 0.035 : 0,
                }}
                className="absolute bottom-1 h-11 w-11 rounded-full bg-white"
              />
            ))}
            <span className="h-12 w-12 rounded-full bg-white" />
          </div>
        )}

        {/* Crisp Interactive Button Layer (unblurred icons & text on top of goo layer) */}
        <div className="relative z-10 flex flex-col items-center justify-end">
          <AnimatePresence>
            {open &&
              actions.map((act, idx) => {
                const Icon = act.icon;
                return (
                  <motion.button
                    key={act.id}
                    type="button"
                    aria-label={act.label}
                    onMouseEnter={() => setHoveredLabel(act.label)}
                    onMouseLeave={() => setHoveredLabel(null)}
                    onClick={act.onClick}
                    initial={reduced ? { opacity: 0 } : { y: 0, scale: 0.35, opacity: 0 }}
                    animate={{ y: -(idx + 1) * 54, scale: 1, opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { y: 0, scale: 0.35, opacity: 0 }}
                    whileHover={reduced ? undefined : { scale: 1.1 }}
                    whileTap={reduced ? undefined : { scale: 0.92 }}
                    transition={{
                      ...SPRING_RUBBER,
                      delay: idx * 0.035,
                    }}
                    className="absolute bottom-1 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#0D0F0E] shadow-lg focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                );
              })}
          </AnimatePresence>

          {/* Main Trigger Orb */}
          <motion.button
            type="button"
            onClick={() => {
              setOpen((prev) => !prev);
              setHoveredLabel(null);
            }}
            aria-expanded={open}
            aria-label={open ? "Đóng menu nhanh" : "Mở menu thao tác nhanh"}
            whileHover={reduced ? undefined : { scale: 1.07 }}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            transition={SPRING_BOUNCY}
            className="relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white text-[#0D0F0E] shadow-[0_10px_30px_rgba(0,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-white"
          >
            <motion.span
              animate={{ rotate: open ? 90 : 0 }}
              transition={SPRING_SNAPPY}
              className="flex items-center justify-center"
            >
              {open ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Plus className="h-5 w-5" aria-hidden="true" />
              )}
            </motion.span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. SCROLL PAGINATION DOTS — Elastic section rail reacting to page scroll
 * ============================================================================ */
const HOME_SECTIONS = [
  { id: "top", code: "01", label: "Hero Stage" },
  { id: "achievements", code: "02", label: "Thành tích" },
  { id: "coaching", code: "03", label: "Gói Coaching" },
  { id: "supplements", code: "04", label: "Supplements" },
  { id: "faq", code: "05", label: "Hỏi đáp FAQ" },
  { id: "join", code: "06", label: "Đăng ký 1-1" },
];

export function ScrollPaginationDots() {
  const { reduced } = useTactileMotion();
  const [activeId, setActiveId] = useState("top");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const vh = Math.max(window.innerHeight, 480);
      const triggerY = scrollY + vh * 0.38;

      let current = HOME_SECTIONS[0].id;
      for (const sec of HOME_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (top <= triggerY) {
          current = sec.id;
        }
      }

      if (scrollY + vh >= document.documentElement.scrollHeight - 60) {
        for (let i = HOME_SECTIONS.length - 1; i >= 0; i--) {
          if (document.getElementById(HOME_SECTIONS[i].id)) {
            current = HOME_SECTIONS[i].id;
            break;
          }
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    const mainEl = document.querySelector("main") ?? document.body;
    const mo = new MutationObserver(schedule);
    mo.observe(mainEl, { childList: true, subtree: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <nav
      aria-label="Vị trí các phân mục trên trang"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {HOME_SECTIONS.map((sec) => {
        const active = sec.id === activeId;
        const hovered = sec.id === hoveredId;

        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => jumpTo(sec.id)}
            onMouseEnter={() => setHoveredId(sec.id)}
            onMouseLeave={() => setHoveredId(null)}
            aria-label={`Đi tới ${sec.code} ${sec.label}`}
            className="group flex cursor-pointer items-center gap-2.5 py-0.5 focus-visible:outline-2 focus-visible:outline-white"
          >
            <AnimatePresence>
              {hovered && (
                <motion.span
                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: 6 }}
                  transition={SPRING_SNAPPY}
                  className="font-numeric rounded-full border border-white/15 bg-[#141615]/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase shadow-lg backdrop-blur-md"
                >
                  {sec.code} · {sec.label}
                </motion.span>
              )}
            </AnimatePresence>

            <motion.span
              animate={{
                height: active ? 24 : hovered ? 14 : 8,
                width: 6,
                opacity: active ? 1 : hovered ? 0.85 : 0.35,
              }}
              transition={reduced ? { duration: 0.12 } : SPRING_BOUNCY}
              className="block rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.35)]"
            />
          </button>
        );
      })}
    </nav>
  );
}

/* ============================================================================
 * 5. STEP PROGRESS BAR — Animated roadmap with self-drawing connector paths
 * ============================================================================ */
export interface StepItem {
  number: string;
  title: string;
  description?: string;
}

interface StepProgressBarProps {
  steps: StepItem[];
  activeStep?: number;
  onStepClick?: (index: number) => void;
  compact?: boolean;
  className?: string;
}

export function StepProgressBar({
  steps,
  activeStep = steps.length - 1,
  onStepClick,
  compact = false,
  className = "",
}: StepProgressBarProps) {
  const { reduced } = useTactileMotion();

  return (
    <div className={`w-full ${className}`}>
      <div
        className={`relative grid gap-4 ${
          steps.length === 3
            ? "grid-cols-3"
            : steps.length === 4
            ? "grid-cols-2 lg:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-4"
        }`}
      >
        {/* Animated self-drawing horizontal connector line on desktop */}
        {!compact && steps.length >= 3 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-5 hidden h-px bg-white/10 lg:block"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{
                scaleX: Math.max(0.05, activeStep / Math.max(steps.length - 1, 1)),
              }}
              viewport={{ once: true, amount: 0.4 }}
              transition={
                reduced
                  ? { duration: 0.15 }
                  : { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
              }
              style={{ transformOrigin: "left" }}
              className="h-full w-full bg-gradient-to-r from-white/40 via-white to-white"
            />
          </div>
        )}

        {steps.map((step, idx) => {
          const done = idx <= activeStep;
          const isCurrent = idx === activeStep;
          const InteractiveTag = onStepClick ? "button" : "div";

          return (
            <InteractiveTag
              key={step.number}
              type={onStepClick ? "button" : undefined}
              onClick={onStepClick ? () => onStepClick(idx) : undefined}
              className={`relative z-10 flex flex-col ${
                compact ? "items-center text-center" : "items-start lg:items-center lg:text-center"
              } ${onStepClick ? "cursor-pointer" : ""}`}
            >
              <motion.span
                initial={reduced ? undefined : { scale: 0.85, opacity: 0 }}
                whileInView={{ scale: isCurrent ? 1.08 : 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ ...SPRING_BOUNCY, delay: idx * 0.08 }}
                className={`font-numeric flex items-center justify-center rounded-full border font-bold transition-colors ${
                  compact ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-xs"
                } ${
                  done
                    ? "border-white bg-white text-[#0D0F0E] shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                    : "border-white/20 bg-[#141615] text-[#9CA3AF]"
                }`}
              >
                {step.number}
              </motion.span>

              <p
                className={`mt-2.5 font-bold ${
                  compact ? "text-[11px]" : "text-sm"
                } ${done ? "text-white" : "text-[#9CA3AF]"}`}
              >
                {step.title}
              </p>

              {step.description && !compact && (
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  {step.description}
                </p>
              )}
            </InteractiveTag>
          );
        })}
      </div>
    </div>
  );
}
