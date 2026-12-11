"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  SPRING_BOUNCY,
  SPRING_GENTLE,
  SPRING_SNAPPY,
  useTactileMotion,
} from "./presets";

/* ============================================================================
 * 1. SCRAMBLE TEXT — Character decode effect on mount or scroll-in
 * ============================================================================ */
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/+";

interface ScrambleTextProps {
  text: string;
  className?: string;
  trigger?: "mount" | "inView";
  durationMs?: number;
  delayMs?: number;
  replayOnHover?: boolean;
}

export function ScrambleText({
  text,
  className = "",
  trigger = "inView",
  durationMs = 680,
  delayMs = 0,
  replayOnHover = false,
}: ScrambleTextProps) {
  const { reduced } = useTactileMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [scrambled, setScrambled] = useState<string | null>(null);
  const [cycle, setCycle] = useState(0);
  const hasPlayedRef = useRef(false);

  const shouldRun =
    !reduced && (trigger === "mount" || inView || cycle > 0);

  useEffect(() => {
    if (!shouldRun) return;
    if (cycle === 0 && hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    let rafId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const chars = Array.from(text);

    const startDecode = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const revealCount = Math.floor(eased * chars.length);

        const next = chars
          .map((ch, idx) => {
            if (ch === " " || ch === "\n" || ch === "·" || ch === "-" || ch === "&") {
              return ch;
            }
            if (idx < revealCount) return ch;
            const seed = Math.floor((now / 36 + idx * 7) % SCRAMBLE_GLYPHS.length);
            return SCRAMBLE_GLYPHS[seed];
          })
          .join("");

        setScrambled(next);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setScrambled(null);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    if (delayMs > 0 && cycle === 0) {
      timeoutId = setTimeout(startDecode, delayMs);
    } else {
      startDecode();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [shouldRun, text, durationMs, delayMs, cycle]);

  const rendered = !reduced && scrambled !== null ? scrambled : text;

  return (
    <span
      ref={ref}
      onMouseEnter={replayOnHover && !reduced ? () => setCycle((c) => c + 1) : undefined}
      className={className}
      aria-label={text}
    >
      <span aria-hidden="true">{rendered}</span>
    </span>
  );
}

/* ============================================================================
 * 2. WORD ROLL — Vertical masked word-by-word spring roll entrance
 * ============================================================================ */
interface WordRollProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  trigger?: "mount" | "inView";
}

export function WordRoll({
  text,
  className = "",
  wordClassName = "",
  delay = 0,
  stagger = 0.055,
  trigger = "inView",
}: WordRollProps) {
  const { reduced } = useTactileMotion();
  const containerRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.1 });
  const words = useMemo(() => text.split(" "), [text]);
  const shouldShow = trigger === "mount" || inView;

  return (
    <span
      ref={containerRef}
      className={`inline-flex flex-wrap gap-x-[0.26em] leading-[1.2] ${className}`}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden pt-[0.28em] pb-[0.14em] -mt-[0.28em] -mb-[0.14em] align-bottom"
        >
          <motion.span
            className={`inline-block will-change-transform ${wordClassName}`}
            initial={reduced ? { opacity: 0 } : { y: "105%", opacity: 0 }}
            animate={
              shouldShow
                ? { y: "0%", opacity: 1 }
                : reduced
                ? { opacity: 0 }
                : { y: "105%", opacity: 0 }
            }
            transition={
              reduced
                ? { duration: 0.16, delay: idx * 0.02 }
                : {
                    ...SPRING_SNAPPY,
                    delay: delay + idx * stagger,
                  }
            }
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ============================================================================
 * 3. ODOMETER COUNTER — Mechanical vertical digit rollers (0-9)
 * ============================================================================ */
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function OdometerDigit({
  digit,
  active,
  reduced,
}: {
  digit: number;
  active: boolean;
  reduced: boolean;
}) {
  const target = active ? digit : 0;
  return (
    <span
      className="relative inline-flex h-[1.12em] w-[0.62em] flex-col overflow-hidden align-bottom leading-[1.12em]"
      aria-hidden="true"
    >
      <motion.span
        className="flex flex-col items-center will-change-transform"
        initial={{ y: "0%" }}
        animate={{ y: `-${target * 10}%` }}
        transition={
          reduced
            ? { duration: 0.12 }
            : {
                type: "spring",
                stiffness: 180,
                damping: 22,
                mass: 0.9,
              }
        }
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            className="flex h-[1.12em] items-center justify-center leading-[1.12em]"
          >
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface OdometerCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: "plain" | "vnd" | "comma";
  decimals?: number;
  className?: string;
  trigger?: "mount" | "inView";
}

export function OdometerCounter({
  value,
  prefix = "",
  suffix = "",
  format = "plain",
  decimals = 0,
  className = "",
  trigger = "inView",
}: OdometerCounterProps) {
  const { reduced } = useTactileMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const active = trigger === "mount" || inView;

  const formatted = useMemo(() => {
    const safe = Number.isFinite(value) ? value : 0;
    if (format === "vnd") {
      return new Intl.NumberFormat("vi-VN").format(Math.round(safe));
    }
    if (format === "comma") {
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(safe);
    }
    return decimals > 0 ? safe.toFixed(decimals) : String(Math.round(safe));
  }, [value, format, decimals]);

  const chars = useMemo(() => Array.from(formatted), [formatted]);

  return (
    <span
      ref={ref}
      className={`font-numeric inline-flex items-baseline tabular-nums ${className}`}
      aria-label={`${prefix}${formatted}${suffix}`}
    >
      {prefix && (
        <span aria-hidden="true" className="whitespace-pre">
          {prefix}
        </span>
      )}
      {chars.map((ch, idx) => {
        if (ch >= "0" && ch <= "9") {
          return (
            <OdometerDigit
              key={`d-${chars.length - idx}`}
              digit={Number(ch)}
              active={active}
              reduced={reduced}
            />
          );
        }
        return (
          <span key={`s-${idx}`} aria-hidden="true" className="inline-block">
            {ch}
          </span>
        );
      })}
      {suffix && (
        <span aria-hidden="true" className="whitespace-pre">
          {suffix}
        </span>
      )}
    </span>
  );
}

/* ============================================================================
 * 4. WEIGHT WAVE TEXT — Proximity font-weight & lift ripple on hover
 * ============================================================================ */
interface WeightWaveTextProps {
  text: string;
  className?: string;
}

export function WeightWaveText({ text, className = "" }: WeightWaveTextProps) {
  const { reduced } = useTactileMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const tokens = useMemo(() => text.split(" "), [text]);

  return (
    <span
      className={`inline-flex flex-wrap items-baseline gap-x-[0.3em] select-none ${className}`}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {tokens.map((word, idx) => {
        const dist = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
        const weight =
          reduced || hoveredIdx === null
            ? 500
            : dist === 0
            ? 800
            : dist === 1
            ? 700
            : dist === 2
            ? 600
            : 400;
        const liftY =
          reduced || hoveredIdx === null
            ? 0
            : dist === 0
            ? -3
            : dist === 1
            ? -1.5
            : 0;
        const scale =
          reduced || hoveredIdx === null
            ? 1
            : dist === 0
            ? 1.05
            : dist === 1
            ? 1.02
            : 1;

        return (
          <motion.span
            key={`${word}-${idx}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            animate={{
              y: liftY,
              scale,
              fontWeight: weight,
            }}
            transition={reduced ? { duration: 0.1 } : SPRING_BOUNCY}
            className="inline-block cursor-default will-change-transform"
          >
            {word}
          </motion.span>
        );
      })}
    </span>
  );
}

/* ============================================================================
 * 5. READ ALONG PARAGRAPH — Scroll-linked word illumination (Lens Paragraph)
 * ============================================================================ */
function ReadAlongWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.26, 1]);
  const y = useTransform(progress, range, [3, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className="inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}

interface ReadAlongParagraphProps {
  text: string;
  className?: string;
}

export function ReadAlongParagraph({
  text,
  className = "",
}: ReadAlongParagraphProps) {
  const { reduced } = useTactileMotion();
  const containerRef = useRef<HTMLParagraphElement>(null);
  const words = useMemo(() => text.split(" "), [text]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.94", "end 0.68"],
  });

  if (reduced) {
    return <p className={className}>{text}</p>;
  }

  return (
    <p
      ref={containerRef}
      className={`flex flex-wrap gap-x-[0.28em] gap-y-[0.06em] ${className}`}
    >
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1.6 / words.length);
        return (
          <ReadAlongWord
            key={`${word}-${idx}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
          />
        );
      })}
    </p>
  );
}

/* ============================================================================
 * 6. ROLL LINK — Dual-layer vertical rolling link with index badge (01, 02...)
 * ============================================================================ */
interface RollLinkProps {
  href: string;
  label: string;
  index?: string;
  indexClassName?: string;
  active?: boolean;
  external?: boolean;
  icon?: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function RollLink({
  href,
  label,
  index,
  indexClassName = "",
  active = false,
  external = false,
  icon,
  className = "",
  onClick,
}: RollLinkProps) {
  const { reduced } = useTactileMotion();
  const [hovered, setHovered] = useState(false);

  const inner = (
    <>
      {index && (
        <span
          className={`font-numeric text-[10px] font-semibold tracking-wider transition-opacity duration-200 ${
            active ? "opacity-75" : "opacity-55 group-hover:opacity-100"
          } ${indexClassName}`}
        >
          {index}
        </span>
      )}
      {icon}
      <span className="relative inline-flex h-[1.48em] flex-col overflow-hidden leading-[1.48em]">
        <motion.span
          className="inline-block will-change-transform"
          animate={{ y: hovered && !reduced ? "-100%" : "0%" }}
          transition={reduced ? { duration: 0.1 } : SPRING_GENTLE}
        >
          {label}
        </motion.span>
        <motion.span
          aria-hidden="true"
          className="inline-block will-change-transform"
          animate={{ y: hovered && !reduced ? "-100%" : "0%" }}
          transition={reduced ? { duration: 0.1 } : SPRING_GENTLE}
        >
          {label}
        </motion.span>
      </span>
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`group inline-flex items-center gap-1.5 ${className}`}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group inline-flex items-center gap-1.5 ${className}`}
    >
      {inner}
    </Link>
  );
}
