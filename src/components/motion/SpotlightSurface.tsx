"use client";

import React, { useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { EASE_EDITORIAL, SPRING_TACTILE, useTactileMotion } from "./presets";

/* ============================================================================
 * 1. DOT-MATRIX SPOTLIGHT BACKDROP — Dual-surface radial light-mask + grid parallax
 * Uses pure CSS variables (--spot-x, --spot-y, --spot-alpha) updated in rAF lerp
 * with 0 React re-renders per frame and isolated compositing layer (zero 3D lag).
 * ============================================================================ */
interface DotMatrixSpotlightBackdropProps {
  /** "hero" keeps the center open for the 3D athlete; "section" spans full section behind cards */
  variant?: "hero" | "section";
  coordinateLabel?: string;
  className?: string;
}

export function DotMatrixSpotlightBackdrop({
  variant = "section",
  coordinateLabel = "JELYOS · NATURAL STAGE",
  className = "",
}: DotMatrixSpotlightBackdropProps) {
  const { reduced } = useTactileMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-only vertical parallax offset for the dot-matrix layer vs foreground cards
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const gridParallaxY = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const markerParallaxY = useTransform(scrollYProgress, [0, 1], [14, -14]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reduced) return;

    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;

    let targetX = el.clientWidth * 0.5;
    let targetY = el.clientHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let targetAlpha = isCoarsePointer ? 0.72 : 0.45;
    let currentAlpha = targetAlpha;
    let rafId = 0;
    let active = true;

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarsePointer) return;
      const rect = el.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left - 120 &&
        e.clientX <= rect.right + 120 &&
        e.clientY >= rect.top - 120 &&
        e.clientY <= rect.bottom + 120;

      if (inside) {
        targetX = e.clientX - rect.left;
        targetY = e.clientY - rect.top;
        targetAlpha = 1;
      } else {
        targetAlpha = 0.25;
      }
    };

    const onScrollTouch = () => {
      if (!isCoarsePointer) return;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 640);
      const ratio = Math.min(1, Math.max(0, (vh * 0.6 - rect.top) / Math.max(rect.height, 1)));
      targetX = el.clientWidth * (0.3 + Math.sin(ratio * Math.PI) * 0.4);
      targetY = el.clientHeight * (0.15 + ratio * 0.7);
      targetAlpha = 0.78;
    };

    const tick = () => {
      if (!active) return;
      // Smooth spring-like damping lerp (~0.085 per frame)
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      currentAlpha += (targetAlpha - currentAlpha) * 0.07;

      el.style.setProperty("--spot-x", `${currentX.toFixed(1)}px`);
      el.style.setProperty("--spot-y", `${currentY.toFixed(1)}px`);
      el.style.setProperty("--spot-alpha", currentAlpha.toFixed(3));

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    if (isCoarsePointer) {
      onScrollTouch();
      window.addEventListener("scroll", onScrollTouch, { passive: true });
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScrollTouch);
    };
  }, [reduced]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ isolation: "isolate" }}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Layer 1: Subtle Base Dot-Matrix Grid with gentle scroll parallax */}
      <motion.div
        style={reduced ? undefined : { y: gridParallaxY }}
        className={`jelyos-dot-matrix absolute -inset-y-8 inset-x-0 will-change-transform ${
          variant === "hero" ? "opacity-35" : "opacity-50"
        }`}
      />

      {/* Layer 2: Dynamic Radial Light-Mask revealing crisp high-contrast dot grid + soft aura */}
      {!reduced && (
        <motion.div
          style={{ y: gridParallaxY }}
          className="jelyos-spotlight-mask-layer absolute -inset-y-8 inset-x-0 will-change-transform"
        >
          <div className="jelyos-dot-matrix-bright absolute inset-0" />
          <div className="jelyos-spotlight-halo absolute inset-0" />
        </motion.div>
      )}

      {/* Layer 3: Subtle Technical Coordinate Markers (offset parallax depth) */}
      <motion.div
        style={reduced ? undefined : { y: markerParallaxY }}
        className="font-numeric absolute inset-x-0 top-6 flex items-center justify-between px-6 text-[10px] tracking-[0.22em] text-white/25 uppercase will-change-transform sm:px-10"
      >
        <span>+ {coordinateLabel}</span>
        <span className="hidden sm:inline">10.77°N · 106.69°E +</span>
      </motion.div>

      {/* Soft edge vignette fading smoothly into surrounding section surface */}
      <div className="jelyos-spotlight-vignette absolute inset-0" />
    </div>
  );
}

/* ============================================================================
 * 2. SPOTLIGHT CARD — Cursor-tracking 1px spotlight border + subtle inner dot reveal + glint
 * ============================================================================ */
interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  showDots?: boolean;
  glint?: boolean;
}

export function SpotlightCard({
  children,
  className = "",
  showDots = true,
  glint = true,
}: SpotlightCardProps) {
  const { reduced } = useTactileMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--card-mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    cardRef.current.style.setProperty("--card-my", `${(e.clientY - rect.top).toFixed(1)}px`);
    cardRef.current.style.setProperty("--card-spot-opacity", "1");
  };

  const handleLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--card-spot-opacity", "0");
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`jelyos-spotlight-card group relative overflow-hidden ${className}`}
    >
      {/* 1px Luminous Spotlight Border Sweep */}
      {!reduced && (
        <span
          aria-hidden="true"
          className="jelyos-spotlight-border pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
      )}

      {/* Subtle Internal Radial Glow + Micro Dot Reveal on Cursor */}
      {!reduced && (
        <span
          aria-hidden="true"
          className="jelyos-card-spotlight-fill pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
        >
          {showDots && (
            <span className="jelyos-dot-matrix-card absolute inset-0 rounded-[inherit]" />
          )}
        </span>
      )}

      {/* Diagonal Hover Glint Sheen */}
      {!reduced && glint && (
        <span
          aria-hidden="true"
          className="jelyos-glint-sweep pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
      )}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* ============================================================================
 * 3. SPOTLIGHT PILL — Tactile pill wrapper with hover glint & spring micro-bounce
 * ============================================================================ */
interface SpotlightPillProps {
  children: React.ReactNode;
  className?: string;
}

export function SpotlightPill({ children, className = "" }: SpotlightPillProps) {
  const { reduced } = useTactileMotion();

  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -1.5, scale: 1.02 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={SPRING_TACTILE}
      className={`group relative inline-flex overflow-hidden rounded-full will-change-transform ${className}`}
    >
      {children}
      {!reduced && (
        <span
          aria-hidden="true"
          className="jelyos-glint-sweep pointer-events-none absolute inset-0 rounded-full"
        />
      )}
    </motion.div>
  );
}

/* ============================================================================
 * 4. MASKED HEADLINE REVEAL — Crisp editorial clip-path slide-up + subtle tracking settle
 * ============================================================================ */
interface MaskedHeadlineRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  trigger?: "mount" | "inView";
}

export function MaskedHeadlineReveal({
  children,
  className = "",
  delay = 0,
  trigger = "inView",
}: MaskedHeadlineRevealProps) {
  const { reduced } = useTactileMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const visible = trigger === "mount" || inView;

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`overflow-hidden pt-[0.24em] pb-[0.12em] -mt-[0.24em] -mb-[0.12em] ${className}`}
    >
      <motion.div
        initial={{
          opacity: 0,
          y: 18,
          clipPath: "inset(-25% 0 100% 0)",
        }}
        animate={
          visible
            ? { opacity: 1, y: 0, clipPath: "inset(-25% 0 -15% 0)" }
            : { opacity: 0, y: 18, clipPath: "inset(-25% 0 100% 0)" }
        }
        transition={{
          duration: 0.58,
          delay,
          ease: EASE_EDITORIAL,
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
