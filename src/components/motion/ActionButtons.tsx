"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Check, Copy, Heart, Loader2 } from "lucide-react";
import { SPRING_BOUNCY, SPRING_RUBBER, SPRING_SNAPPY, SPRING_TACTILE, useTactileMotion } from "./presets";
import { OdometerCounter } from "./TypographyMotion";

/* ============================================================================
 * 1. MAGNETIC WRAPPER — Attracts primary CTAs gently toward cursor + spring pop
 * ============================================================================ */
interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticWrapper({
  children,
  className = "",
  strength = 0.28,
}: MagneticWrapperProps) {
  const { reduced } = useTactileMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.65 });
  const y = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.65 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-14, Math.min(14, dx * strength)));
    rawY.set(Math.max(-10, Math.min(10, dy * strength)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { x, y }}
      whileTap={reduced ? undefined : { scale: 0.96 }}
      transition={SPRING_TACTILE}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
 * 2. LOADING TO SUCCESS BUTTON — Idle -> Loading -> Spring Checkmark morph
 * ============================================================================ */
export type ButtonAsyncState = "idle" | "loading" | "success";

interface LoadingSuccessButtonProps {
  state: ButtonAsyncState;
  idleContent: React.ReactNode;
  loadingLabel?: string;
  successLabel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function LoadingSuccessButton({
  state,
  idleContent,
  loadingLabel = "Đang xử lý...",
  successLabel = "Hoàn tất!",
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: LoadingSuccessButtonProps) {
  const { reduced, snappy } = useTactileMotion();

  return (
    <motion.button
      type={type}
      disabled={disabled || state === "loading"}
      onClick={onClick}
      whileHover={reduced || disabled ? undefined : { scale: 1.015 }}
      whileTap={reduced || disabled ? undefined : { scale: 0.975 }}
      transition={snappy}
      className={`relative overflow-hidden ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {state === "idle" && (
          <motion.span
            key="idle"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={snappy}
            className="inline-flex items-center justify-center gap-2"
          >
            {idleContent}
          </motion.span>
        )}

        {state === "loading" && (
          <motion.span
            key="loading"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={snappy}
            className="inline-flex items-center justify-center gap-2"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {state === "success" && (
          <motion.span
            key="success"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            transition={SPRING_BOUNCY}
            className="inline-flex items-center justify-center gap-2"
          >
            <motion.span
              initial={reduced ? undefined : { scale: 0, rotate: -35 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={SPRING_RUBBER}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white"
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </motion.span>
            <span>{successLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ============================================================================
 * 3. HOLD TO CONFIRM BUTTON — Tactile hold-to-publish progress bar + spring pop
 * ============================================================================ */
interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  holdDurationMs?: number;
  idleLabel?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  loadingLabel?: string;
  state?: ButtonAsyncState;
  disabled?: boolean;
  className?: string;
}

export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = 1150,
  idleLabel = "Giữ để xác nhận đăng ký gói",
  holdingLabel = "Đang giữ để xác nhận...",
  confirmedLabel = "Đã xác nhận!",
  loadingLabel = "Đang gửi hồ sơ...",
  state = "idle",
  disabled = false,
  className = "",
}: HoldToConfirmButtonProps) {
  const { reduced, snappy } = useTactileMotion();
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stopHold = useCallback(() => {
    setHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!triggeredRef.current) {
      setProgress(0);
    }
  }, []);

  const startHold = useCallback(() => {
    if (disabled || state !== "idle") return;
    if (reduced) {
      onConfirm();
      return;
    }
    triggeredRef.current = false;
    setProgress(0);
    setHolding(true);
    startRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / holdDurationMs);
      setProgress(pct);
      if (pct >= 1) {
        triggeredRef.current = true;
        setHolding(false);
        rafRef.current = null;
        onConfirm();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, [disabled, state, reduced, holdDurationMs, onConfirm]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const pctInt = Math.round((holding ? progress : 0) * 100);

  return (
    <motion.button
      type="button"
      disabled={disabled || state === "loading"}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          stopHold();
        }
      }}
      animate={holding ? { scale: 0.985 } : { scale: 1 }}
      transition={snappy}
      className={`relative select-none overflow-hidden ${className}`}
    >
      {/* Elastic Progress Fill Layer */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-emerald-400/25"
        style={{ width: `${state === "success" ? 100 : pctInt}%` }}
        transition={{ duration: 0.05 }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[3px] bg-emerald-400"
        style={{ width: `${state === "success" ? 100 : pctInt}%` }}
      />

      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {state === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </>
        ) : state === "success" ? (
          <>
            <Check className="h-4 w-4 text-emerald-500 stroke-[3]" aria-hidden="true" />
            <span>{confirmedLabel}</span>
          </>
        ) : holding ? (
          <>
            <span>{holdingLabel}</span>
            <span className="font-numeric rounded-full bg-black/15 px-2 py-0.5 text-[11px] font-bold">
              {pctInt}%
            </span>
          </>
        ) : (
          <span>{idleLabel}</span>
        )}
      </span>
    </motion.button>
  );
}

/* ============================================================================
 * 4. COPY BUTTON — Spring bounce Copy -> Copied confirmation
 * ============================================================================ */
interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  onCopied?: () => void;
}

export function CopyButton({
  value,
  label = "Sao chép",
  copiedLabel = "Đã sao chép",
  className = "",
  onCopied,
}: CopyButtonProps) {
  const { reduced, bouncy } = useTactileMotion();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      whileHover={reduced ? undefined : { scale: 1.03 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      transition={bouncy}
      aria-label={`${label}: ${value}`}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#D1D5DB] transition-colors hover:border-white/35 hover:text-white ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
            transition={SPRING_BOUNCY}
            className="inline-flex items-center gap-1.5 text-emerald-400"
          >
            <Check className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
            transition={SPRING_SNAPPY}
            className="inline-flex items-center gap-1.5"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ============================================================================
 * 5. LIKE BURST BUTTON — Heart button with radial particle explosion
 * ============================================================================ */
const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

interface LikeBurstButtonProps {
  initialCount?: number;
  label?: string;
  className?: string;
}

export function LikeBurstButton({
  initialCount = 24,
  label = "Hữu ích",
  className = "",
}: LikeBurstButtonProps) {
  const { reduced } = useTactileMotion();
  const [liked, setLiked] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const count = initialCount + (liked ? 1 : 0);

  const toggle = () => {
    setLiked((prev) => {
      if (!prev) setBurstKey((k) => k + 1);
      return !prev;
    });
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileTap={reduced ? undefined : { scale: 0.9 }}
      transition={SPRING_BOUNCY}
      aria-pressed={liked}
      className={`relative inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        liked
          ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
          : "border-white/15 bg-white/5 text-[#D1D5DB] hover:border-white/35 hover:text-white"
      } ${className}`}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        <motion.span
          animate={
            liked && !reduced
              ? { scale: [1, 1.45, 0.92, 1.08, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.45 }}
        >
          <Heart
            className={`h-3.5 w-3.5 transition-colors ${
              liked ? "fill-rose-400 text-rose-400" : ""
            }`}
            aria-hidden="true"
          />
        </motion.span>

        {/* Radial Particle Burst */}
        {!reduced && burstKey > 0 && liked && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {BURST_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const tx = Math.cos(rad) * (idx % 2 === 0 ? 18 : 13);
              const ty = Math.sin(rad) * (idx % 2 === 0 ? 18 : 13);
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: tx, y: ty, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute h-1.5 w-1.5 rounded-full ${
                    idx % 2 === 0 ? "bg-rose-400" : "bg-amber-300"
                  }`}
                />
              );
            })}
          </span>
        )}
      </span>

      <span>{label}</span>
      <OdometerCounter value={count} trigger="mount" className="text-xs font-bold" />
    </motion.button>
  );
}
