"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Trophy,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  Dumbbell,
  Flame,
  Target,
  Activity,
  Footprints,
  Info,
  X,
  Gauge,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import {
  DotMatrixSpotlightBackdrop,
  MagneticWrapper,
  MaskedHeadlineReveal,
  OdometerCounter,
  ParallaxGlassFlipCard,
  ScrambleText,
  SpotlightCard,
  SpotlightPill,
  SPRING_GENTLE,
  SPRING_SNAPPY,
  WeightWaveText,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";
import {
  FOCUS_STAGES,
  FOCUS_STAGE_IDS,
  type FocusStageConfig,
} from "./Focus3DData";

const EMPTY_SUBSCRIBE = () => () => {};

const STAGE_ICONS = {
  "focus-arms": Dumbbell,
  "focus-back": Activity,
  "focus-core": Flame,
  "focus-legs": Footprints,
} as const;

export function HeroSection() {
  const { openCoachingModal, triggerSupplementTransition, setTdeeOpen } =
    useApp();
  const { reduced } = useTactileMotion();

  const mounted = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [activeFocusIdx, setActiveFocusIdx] = useState<number | null>(null);
  const [detailStage, setDetailStage] = useState<FocusStageConfig | null>(null);
  const [fastScrollToast, setFastScrollToast] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastToastAtRef = useRef(0);
  const lastUserInputAtRef = useRef(0);
  const programmaticUntilRef = useRef(0);
  const isTouchingRef = useRef(false);
  const scrollSampleRef = useRef<{ y: number; t: number }>({ y: 0, t: 0 });
  const pillRef = useRef<HTMLButtonElement | null>(null);

  // Lock background scroll & handle Escape while Mobile Focus detail popup is open
  useEffect(() => {
    if (!detailStage) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailStage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [detailStage]);

  // Trigger debounced fast-scroll warning toast (auto-hides after 1.5s)
  const triggerFastScrollToast = useCallback(() => {
    const now = performance.now();
    if (now - lastToastAtRef.current < 3400) return;
    lastToastAtRef.current = now;
    setFastScrollToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setFastScrollToast(false);
    }, 1500);
  }, []);

  // Track active focus checkpoint, gentle scroll-snap settling, and fast-scroll velocity warning
  useEffect(() => {
    const getCheckpointCenters = () => {
      const vh = Math.max(window.innerHeight, 560);
      const scrollY = window.scrollY;
      return FOCUS_STAGE_IDS.map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return rect.top + scrollY + rect.height * 0.5 - vh * 0.5;
      });
    };

    const markUserInput = () => {
      lastUserInputAtRef.current = performance.now();
      if (snapTimerRef.current) {
        clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
    };

    const onTouchStart = () => {
      isTouchingRef.current = true;
      markUserInput();
    };

    const onTouchEnd = () => {
      isTouchingRef.current = false;
      lastUserInputAtRef.current = performance.now();
    };

    const onHashJump = () => {
      programmaticUntilRef.current = performance.now() + 1400;
    };

    const onDocumentClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest("a[href*='#']");
      if (anchor) {
        programmaticUntilRef.current = performance.now() + 1400;
      }
    };

    const updateFocusTracking = () => {
      const now = performance.now();
      const scrollY = window.scrollY;
      const vh = Math.max(window.innerHeight, 560);
      const centers = getCheckpointCenters();

      if (centers.every((v): v is number => v !== null)) {
        const c0 = centers[0] as number;
        const c3 = centers[3] as number;
        const enterStart = c0 - vh * 0.44;
        const exitEnd = c3 + vh * 0.44;

        // Determine active Focus stage (1..4) for mobile compact pill & SVG pointer
        if (scrollY >= enterStart && scrollY <= exitEnd) {
          let nearestIdx = 1;
          let nearestDist = Infinity;
          for (let i = 0; i < 4; i++) {
            const d = Math.abs(scrollY - (centers[i] as number));
            if (d < nearestDist) {
              nearestDist = d;
              nearestIdx = i + 1;
            }
          }
          setActiveFocusIdx(nearestIdx);

          // Measure scroll velocity inside the 3D Focus runway (only from real user wheel/touch gestures)
          const sample = scrollSampleRef.current;
          const dt = now - sample.t;
          if (sample.t > 0 && dt >= 45 && dt <= 260) {
            const dy = Math.abs(scrollY - sample.y);
            const velocityPxPerSec = (dy / dt) * 1000;
            const stageLag = Number(
              document.documentElement.dataset.jelyosStageLag || "0"
            );
            const isMobile = window.innerWidth < 768;
            const speedLimit = isMobile ? 1650 : 2300;
            const recentUserGesture = now - lastUserInputAtRef.current < 700;
            const isProgrammatic = now < programmaticUntilRef.current;
            const modalOpen = document.body.style.overflow === "hidden";

            if (
              !reduced &&
              !modalOpen &&
              !isProgrammatic &&
              recentUserGesture &&
              velocityPxPerSec > speedLimit &&
              (stageLag > 0.2 || dy > vh * 0.32)
            ) {
              triggerFastScrollToast();
            }
          }
          if (sample.t === 0 || dt >= 55) {
            scrollSampleRef.current = { y: scrollY, t: now };
          }

          // Gentle checkpoint snap settle when user pauses near a Focus stop
          if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
          if (
            !reduced &&
            !isTouchingRef.current &&
            now > programmaticUntilRef.current &&
            document.body.style.overflow !== "hidden"
          ) {
            snapTimerRef.current = setTimeout(() => {
              if (
                isTouchingRef.current ||
                performance.now() < programmaticUntilRef.current ||
                document.body.style.overflow === "hidden"
              ) {
                return;
              }
              const latestY = window.scrollY;
              const latestCenters = getCheckpointCenters();
              let bestTarget: number | null = null;
              let bestDelta = Infinity;
              for (let i = 0; i < 4; i++) {
                const centerY = latestCenters[i];
                if (centerY === null) continue;
                const dist = Math.abs(latestY - centerY);
                if (dist < bestDelta) {
                  bestDelta = dist;
                  bestTarget = centerY;
                }
              }
              // Snap gently if stopped within ±34% of a checkpoint center and not already aligned
              if (
                bestTarget !== null &&
                bestDelta > 10 &&
                bestDelta < vh * 0.34
              ) {
                programmaticUntilRef.current = performance.now() + 700;
                window.scrollTo({ top: bestTarget, behavior: "smooth" });
              }
            }, 170);
          }
        } else {
          setActiveFocusIdx(null);
          scrollSampleRef.current = { y: scrollY, t: now };
        }
      } else {
        setActiveFocusIdx(null);
      }
    };

    updateFocusTracking();
    window.addEventListener("scroll", updateFocusTracking, { passive: true });
    window.addEventListener("resize", updateFocusTracking);
    window.addEventListener("wheel", markUserInput, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", markUserInput, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("hashchange", onHashJump);
    document.addEventListener("click", onDocumentClick);

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
      window.removeEventListener("scroll", updateFocusTracking);
      window.removeEventListener("resize", updateFocusTracking);
      window.removeEventListener("wheel", markUserInput);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", markUserInput);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("hashchange", onHashJump);
      document.removeEventListener("click", onDocumentClick);
    };
  }, [reduced, triggerFastScrollToast]);

  // Initialize deterministic fallback SVG arrow path immediately whenever active stage switches (both PC & Mobile)
  const activeStage =
    activeFocusIdx !== null ? FOCUS_STAGES[activeFocusIdx - 1] ?? null : null;

  useEffect(() => {
    if (!activeStage || typeof window === "undefined") {
      return;
    }
    const rafId = requestAnimationFrame(() => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const isDesktop = vw >= 768;
      const sourceEl = isDesktop
        ? document.getElementById(`jelyos-focus-card-${activeStage.id}`)
        : pillRef.current ?? document.getElementById("jelyos-focus-pill");
      const pathEl = document.getElementById("jelyos-focus-path");
      const originEl = document.getElementById("jelyos-focus-origin");
      const targetEl = document.getElementById("jelyos-focus-target");
      if (!sourceEl || !pathEl || !targetEl) return;

      const srcRect = sourceEl.getBoundingClientRect();
      if (srcRect.width <= 0 || srcRect.height <= 0) return;

      const fallbackXPercent = isDesktop
        ? 62 + (activeStage.fallback2D[0] - 48) * 0.45
        : activeStage.fallback2D[0];
      const tx = (fallbackXPercent / 100) * vw;
      const ty = (activeStage.fallback2D[1] / 100) * vh;

      if (isDesktop) {
        const startX = srcRect.right;
        const startY = Math.min(
          Math.max(srcRect.top + srcRect.height * 0.42, 68),
          vh - 68
        );
        const elbowX = startX + Math.min(72, Math.max(24, (tx - startX) * 0.34));
        const dx = tx - elbowX;
        const dy = ty - startY;
        const dist = Math.hypot(dx, dy) || 1;
        const endX = tx - (dx / dist) * 11;
        const endY = ty - (dy / dist) * 11;

        pathEl.setAttribute(
          "d",
          `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`
        );
        originEl?.setAttribute("cx", startX.toFixed(1));
        originEl?.setAttribute("cy", startY.toFixed(1));
      } else {
        const startX = srcRect.left + srcRect.width * 0.5;
        const startY = srcRect.bottom;
        const elbowY = startY + 18;
        const dx = tx - startX;
        const dy = ty - elbowY;
        const dist = Math.hypot(dx, dy) || 1;
        const endX = tx - (dx / dist) * 11;
        const endY = ty - (dy / dist) * 11;

        pathEl.setAttribute(
          "d",
          `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${startX.toFixed(1)} ${elbowY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`
        );
        originEl?.setAttribute("cx", startX.toFixed(1));
        originEl?.setAttribute("cy", startY.toFixed(1));
      }

      targetEl.setAttribute(
        "transform",
        `translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`
      );
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeStage]);

  const scrollToFocusStage = useCallback(
    (stageId: string) => {
      const el = document.getElementById(stageId);
      if (!el) return;
      programmaticUntilRef.current = performance.now() + 900;
      el.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    },
    [reduced]
  );

  return (
    <div id="hero-stage-runway" className="pointer-events-none relative z-10 text-white">
      {/* Subtle perimeter dot-matrix & dynamic spotlight backdrop — center kept clear for 3D statue */}
      <DotMatrixSpotlightBackdrop
        variant="hero"
        coordinateLabel="01 · NATURAL RENAISSANCE"
        className="z-0 opacity-75"
      />

      {/* =====================================================================
       * STAGE 0: HERO FULL-BODY FRONT 3/4 STANCE (-6°)
       * Desktop layout preserved 100% unchanged
       * ===================================================================== */}
      <section
        id="top"
        className="relative z-10 flex min-h-[calc(100svh-65px)] items-center"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-4 pt-12 pb-16 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:pt-12 lg:pb-16">
          {/* Left Column (~460px): Editorial Typography & Magnetic Pill CTAs */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0.2 } : SPRING_GENTLE}
            className="pointer-events-auto w-full shrink-0 lg:w-[460px]"
          >
            <SpotlightPill>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <ScrambleText
                  text="01 · THE NATURAL RENAISSANCE"
                  trigger="mount"
                  durationMs={750}
                  replayOnHover
                />
              </div>
            </SpotlightPill>

            <MaskedHeadlineReveal trigger="mount" delay={0.04} className="mt-5">
              <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl xl:text-[56px] xl:leading-[1.06]">
                <WordRoll text="THE NATURAL" trigger="mount" delay={0.05} />
                <span className="mt-1 block font-light text-[#D1D5DB]">
                  <ScrambleText
                    text="RENAISSANCE"
                    trigger="mount"
                    delayMs={220}
                    durationMs={820}
                    replayOnHover
                  />
                </span>
              </h1>
            </MaskedHeadlineReveal>

            {/* Interactive Weight-Wave Training Motto */}
            <div className="mt-3 text-xs tracking-wider text-[#D1D5DB] uppercase">
              <WeightWaveText text="100% TỰ NHIÊN · KHOA HỌC HYPERTROPHY · KỶ LUẬT SÂN KHẤU" />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Hành trình kiến tạo hình thể tự nhiên{" "}
              <strong className="font-semibold text-white">
                100% không chất cấm
              </strong>{" "}
              cùng Coach Nguyễn Trung Hậu. Kết hợp khoa học Hypertrophy, dinh
              dưỡng Macro chính xác và kỷ luật sân khấu chuyên nghiệp.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticWrapper strength={0.3}>
                <SpotlightPill>
                  <button
                    type="button"
                    onClick={() => openCoachingModal()}
                    className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#0D0F0E] shadow-[0_8px_30px_rgba(255,255,255,0.16)] transition-colors duration-200 hover:bg-[#E5E7EB] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                  >
                    <span>Đăng ký Coaching 1-1</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </SpotlightPill>
              </MagneticWrapper>

              <MagneticWrapper strength={0.25}>
                <SpotlightPill>
                  <Link
                    href="/store"
                    onClick={(e) => {
                      e.preventDefault();
                      triggerSupplementTransition("store", e.currentTarget);
                    }}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-white/45 hover:bg-white/15"
                  >
                    <span>Cửa hàng Supplements</span>
                  </Link>
                </SpotlightPill>
              </MagneticWrapper>
            </div>
          </motion.div>

          {/* Right Column: 2 3D Parallax Tilt + Glass Lens + Tap-to-Flip Achievement Cards */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduced ? { duration: 0.2 } : { ...SPRING_GENTLE, delay: 0.12 }
            }
            className="pointer-events-auto flex w-full shrink-0 flex-col gap-4 lg:w-[345px] xl:w-[368px]"
          >
            <ParallaxGlassFlipCard
              className="w-full sm:min-w-[300px]"
              front={
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#D1D5DB] uppercase">
                      Global Classic · Natural
                    </span>
                    <h2 className="mt-2 text-base font-bold leading-snug text-white">
                      <OdometerCounter
                        value={1}
                        prefix="Top "
                        trigger="mount"
                        className="mr-1.5 text-lg font-extrabold text-white"
                      />
                      Men&apos;s Bodybuilding Junior
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                      Vô địch hạng mục VĐV trẻ thể hình tự nhiên, chuẩn tỷ lệ &amp;
                      độ khô sân khấu.
                    </p>
                  </div>
                </div>
              }
              back={
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#0D0F0E] uppercase">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Stage Verified · 100% Natural
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    Global Classic — Men&apos;s Bodybuilding Junior
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#D1D5DB]">
                    <li className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
                      <span>Hạng mục: Junior Natural Bodybuilding</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
                      <span>Tiêu chí: Đối xứng, độ tách nét &amp; posing cổ điển</span>
                    </li>
                  </ul>
                </div>
              }
            />

            <ParallaxGlassFlipCard
              className="w-full sm:min-w-[300px]"
              front={
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                    <Award className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#D1D5DB] uppercase">
                      NPC Natural Regional
                    </span>
                    <h2 className="mt-2 text-base font-bold leading-snug text-white">
                      <OdometerCounter
                        value={2}
                        prefix="Top "
                        trigger="mount"
                        className="mr-1.5 text-lg font-extrabold text-white"
                      />
                      Open Bantamweight - NPC Natural
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                      Á quân hạng cân mở rộng dưới sự kiểm soát doping nghiêm ngặt.
                    </p>
                  </div>
                </div>
              }
              back={
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#0D0F0E] uppercase">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Drug-Tested Regional
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    NPC Natural Regional — Open Bantamweight
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#D1D5DB]">
                    <li className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
                      <span>Hạng cân: Open Bantamweight (≤ 65kg)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#9CA3AF]" aria-hidden="true" />
                      <span>Kiểm tra doping nghiêm ngặt theo chuẩn NPC Natural</span>
                    </li>
                  </ul>
                </div>
              }
            />
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
       * 4 ANATOMICAL 3D FOCUS STAGES WITH SCROLL-SNAP CHECKPOINTS:
       * - Focus 01: Bắp tay & Cầu vai (+20° 3/4 zoom)
       * - Focus 02: Lưng & Xô (~180° back view zoom)
       * - Focus 03: Cơ bụng (+4° front core zoom)
       * - Focus 04: Cơ chân (-12° low quads & calves zoom)
       * Desktop (>=768px): Unchanged left-aligned SpotlightCards
       * Mobile (<768px): Cards hidden; sleek floating Pill + live 3D SVG Arrow
       * ===================================================================== */}
      {FOCUS_STAGES.map((stage) => {
        const StageIcon = STAGE_ICONS[stage.id];
        return (
          <section
            key={stage.id}
            id={stage.id}
            aria-label={`${stage.titleMain} ${stage.titleLight}`}
            className="relative z-10 flex min-h-[88svh] snap-center items-center py-12 md:min-h-[86vh] md:py-16"
          >
            {/* Desktop & Tablet (>= 768px) Editorial Card — strictly preserved */}
            <div className="mx-auto hidden w-full max-w-7xl px-4 sm:px-6 md:block lg:px-8">
              <motion.div
                id={`jelyos-focus-card-${stage.id}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={reduced ? { duration: 0.2 } : SPRING_GENTLE}
                className="pointer-events-auto max-w-md"
              >
                <SpotlightCard className="rounded-2xl border border-white/15 bg-[#141615]/85 p-6 shadow-2xl backdrop-blur-md sm:p-7 lg:bg-[#141615]/78">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[10px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
                    <StageIcon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                    <ScrambleText text={stage.badge} />
                  </span>

                  <MaskedHeadlineReveal className="mt-4">
                    <h2 className="text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                      <WordRoll text={stage.titleMain} />{" "}
                      <span className="font-light text-[#D1D5DB]">
                        <WordRoll text={stage.titleLight} delay={0.12} />
                      </span>
                    </h2>
                  </MaskedHeadlineReveal>

                  <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                    {stage.description}
                  </p>

                  {stage.metrics && (
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      {stage.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5"
                        >
                          <p className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                            {m.label}
                          </p>
                          <p className="mt-1 text-base font-bold text-white sm:text-lg">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {stage.ctaType === "tdee" && (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <MagneticWrapper strength={0.22}>
                        <SpotlightPill>
                          <button
                            type="button"
                            onClick={() => setTdeeOpen(true)}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
                          >
                            <Target className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tính nhanh TDEE &amp; Macro của bạn</span>
                          </button>
                        </SpotlightPill>
                      </MagneticWrapper>
                    </div>
                  )}

                  {stage.ctaType === "coaching" && (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <MagneticWrapper strength={0.22}>
                        <SpotlightPill>
                          <button
                            type="button"
                            onClick={() => openCoachingModal()}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
                          >
                            <span>Đăng ký giáo án toàn thân 1-1</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </SpotlightPill>
                      </MagneticWrapper>
                    </div>
                  )}
                </SpotlightCard>
              </motion.div>
            </div>
          </section>
        );
      })}

      {/* EXIT BUFFER AFTER FOCUS 04: Statue remains opacity 1 through Focus 04, then fades cleanly here before Section 02 */}
      <div aria-hidden="true" className="h-[34svh] md:h-[30vh]" />

      {/* =====================================================================
       * BOTH PC & MOBILE WHITE SVG ARROW + GLOWING ANCHOR DOT
       * - Desktop (>=768px): emerges directly from the right edge of the active Focus Card -> 3D muscle
       * - Mobile (<768px): emerges directly from the bottom edge of the compact rounded pill -> 3D muscle
       * - Pure white (#FFFFFF) line & glowing anchor dot with dark drop-shadow for crisp Light & Dark contrast
       * ===================================================================== */}
      {mounted &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-20">
            <AnimatePresence mode="wait">
              {activeStage && !detailStage && (
                <motion.div
                  key={activeStage.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  className="relative h-full w-full"
                >
                  {/* Pure-white fine SVG connector arrow + glowing anchor dot with dark drop-shadow for Light/Dark contrast */}
                  <svg
                    id="jelyos-focus-svg"
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 h-full w-full overflow-visible"
                    style={{
                      filter:
                        "drop-shadow(0 1px 1.6px rgba(15, 23, 42, 0.85)) drop-shadow(0 0 5px rgba(15, 23, 42, 0.42))",
                    }}
                  >
                    <defs>
                      <marker
                        id="jelyos-arrowhead"
                        viewBox="0 0 10 10"
                        refX="8.2"
                        refY="5"
                        markerWidth="6.5"
                        markerHeight="6.5"
                        orient="auto-start-reverse"
                      >
                        <path
                          d="M 1 1.4 L 9.2 5 L 1 8.6 z"
                          fill="#FFFFFF"
                        />
                      </marker>
                      <radialGradient id="jelyos-anchor-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    <path
                      id="jelyos-focus-path"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      strokeOpacity="0.98"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd="url(#jelyos-arrowhead)"
                    />

                    {/* Subtle origin anchor dot on card right edge (PC) or pill bottom edge (Mobile) */}
                    <circle
                      id="jelyos-focus-origin"
                      cx="-100"
                      cy="-100"
                      r="3"
                      fill="#FFFFFF"
                    />

                    {/* Glowing Anchor Dot right at the 3D muscle target */}
                    <g id="jelyos-focus-target" transform="translate(-100, -100)">
                      <circle r="15" fill="url(#jelyos-anchor-glow)" />
                      {!reduced && (
                        <circle
                          r="9.5"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeOpacity="0.65"
                          strokeWidth="1"
                        >
                          <animate
                            attributeName="r"
                            values="6;13;6"
                            dur="2.2s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="stroke-opacity"
                            values="0.8;0.12;0.8"
                            dur="2.2s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}
                      <circle
                        r="5.5"
                        fill="#FFFFFF"
                        fillOpacity="0.24"
                        stroke="#FFFFFF"
                        strokeWidth="1.3"
                      />
                      <circle r="2.8" fill="#FFFFFF" />
                    </g>
                  </svg>

                  {/* Mobile-only (<768px) Compact Rounded Pill Label (Desktop uses the Focus Card on the left!) */}
                  <div
                    className={`pointer-events-auto fixed top-[80px] flex flex-col gap-2 md:hidden ${
                      activeStage.pillSide === "left"
                        ? "left-4 items-start"
                        : "right-4 items-end"
                    }`}
                  >
                    <motion.button
                      ref={pillRef}
                      id="jelyos-focus-pill"
                      type="button"
                      whileTap={reduced ? undefined : { scale: 0.95 }}
                      onClick={() => setDetailStage(activeStage)}
                      aria-label={`Xem chi tiết giáo án ${activeStage.shortLabel}`}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-[#141615]/88 px-3.5 py-2 text-xs font-bold tracking-wide text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl active:scale-95"
                    >
                      <span className="font-numeric inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-extrabold text-[#0D0F0E]">
                        {activeStage.code}
                      </span>
                      <span className="whitespace-nowrap">{activeStage.shortLabel}</span>
                      <Info className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </motion.button>
                  </div>

                  {/* Mobile-only 4-stage interactive checkpoint dots on opposite upper corner */}
                  <div
                    className={`pointer-events-auto fixed top-[86px] flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141615]/75 px-2.5 py-1.5 backdrop-blur-md md:hidden ${
                      activeStage.pillSide === "left" ? "right-4" : "left-4"
                    }`}
                    role="tablist"
                    aria-label="Chặng Focus 3D"
                  >
                    {FOCUS_STAGES.map((st) => {
                      const isCurrent = st.stageIndex === activeStage.stageIndex;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => scrollToFocusStage(st.id)}
                          aria-label={`Chuyển tới ${st.shortLabel}`}
                          aria-selected={isCurrent}
                          role="tab"
                          className="flex h-4 items-center justify-center px-0.5"
                        >
                          <span
                            className={`block h-1.5 rounded-full transition-all duration-300 ${
                              isCurrent
                                ? "w-4 bg-white"
                                : "w-1.5 bg-white/35"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MOBILE FOCUS DETAIL POPUP (React Portal z-[9999] + background scroll lock)
       * ===================================================================== */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {detailStage && (
              <motion.div
                key="focus-stage-detail-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setDetailStage(null)}
                className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-label={`Chi tiết giáo án ${detailStage.shortLabel}`}
              >
                <motion.div
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={(e) => e.stopPropagation()}
                  className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-[#141615] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
                      {detailStage.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailStage(null)}
                      aria-label="Đóng chi tiết nhóm cơ"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white hover:text-[#0D0F0E]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-white uppercase">
                    {detailStage.titleMain}{" "}
                    <span className="font-light text-[#D1D5DB]">
                      {detailStage.titleLight}
                    </span>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#9CA3AF]">
                    {detailStage.description}
                  </p>

                  {detailStage.metrics && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {detailStage.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl border border-white/10 bg-[#0D0F0E]/80 p-3"
                        >
                          <p className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                            {m.label}
                          </p>
                          <p className="mt-1 text-sm font-bold text-white">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {detailStage.ctaType === "tdee" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailStage(null);
                          setTdeeOpen(true);
                        }}
                        className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#0D0F0E]"
                      >
                        <Target className="h-4 w-4" aria-hidden="true" />
                        <span>Tính nhanh TDEE &amp; Macro</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailStage(null);
                          openCoachingModal();
                        }}
                        className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#0D0F0E]"
                      >
                        <span>Đăng ký Coaching 1-1</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* =====================================================================
       * FAST-SCROLL VELOCITY WARNING TOAST (Top edge, auto-dismiss 1.5s, debounced)
       * ===================================================================== */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {fastScrollToast && (
              <motion.div
                key="fast-scroll-warning-toast"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.95 }}
                transition={SPRING_SNAPPY}
                className="pointer-events-none fixed top-[74px] left-1/2 z-[9000] -translate-x-1/2 lg:top-5"
              >
                <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-[#141615]/92 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                  <Gauge className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
                  <span>Bạn đang lướt quá nhanh rồi</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
