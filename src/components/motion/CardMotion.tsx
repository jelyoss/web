"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  type PanInfo,
} from "framer-motion";
import { RotateCw, ChevronLeft, ChevronRight, Star } from "lucide-react";
import {
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_RUBBER,
  SPRING_SNAPPY,
  useTactileMotion,
} from "./presets";
import { LikeBurstButton } from "./ActionButtons";
import { OdometerCounter } from "./TypographyMotion";
import type { TestimonialDTO } from "@/types/domain";

/* ============================================================================
 * 1. PARALLAX GLASS FLIP CARD — 3D Tilt + Cursor Glass Lens + Tap to Flip
 * ============================================================================ */
interface ParallaxGlassFlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
}

export function ParallaxGlassFlipCard({
  front,
  back,
  className = "",
}: ParallaxGlassFlipCardProps) {
  const { reduced } = useTactileMotion();
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const lensX = useMotionValue(50);
  const lensY = useMotionValue(50);
  const lensOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });
  const smoothLensOpacity = useSpring(lensOpacity, { stiffness: 260, damping: 28 });

  const glassLensBg = useMotionTemplate`radial-gradient(240px circle at ${lensX}% ${lensY}%, rgba(255,255,255,0.18), rgba(255,255,255,0.03) 45%, transparent 72%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const px = localX / rect.width;
    const py = localY / rect.height;
    rawRotateY.set((px - 0.5) * 14);
    rawRotateX.set((0.5 - py) * 12);
    lensX.set(px * 100);
    lensY.set(py * 100);
    lensOpacity.set(1);
    cardRef.current.style.setProperty("--card-mx", `${localX.toFixed(1)}px`);
    cardRef.current.style.setProperty("--card-my", `${localY.toFixed(1)}px`);
    cardRef.current.style.setProperty("--card-spot-opacity", "1");
  };

  const handleLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    lensOpacity.set(0);
    cardRef.current?.style.setProperty("--card-spot-opacity", "0");
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ perspective: 1100 }}
      className={`relative select-none ${className}`}
    >
      <motion.div
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative w-full will-change-transform"
      >
        <motion.div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label="Nhấn để lật xem chi tiết giải đấu"
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduced ? { duration: 0.16 } : SPRING_RUBBER}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-white"
        >
          {/* Front Face */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#141615]/80 p-5 shadow-2xl backdrop-blur-md transition-colors hover:border-white/30"
          >
            {!reduced && (
              <>
                <span
                  aria-hidden="true"
                  className="jelyos-spotlight-border pointer-events-none absolute inset-0 z-20 rounded-2xl"
                />
                <span
                  aria-hidden="true"
                  className="jelyos-glint-sweep pointer-events-none absolute inset-0 z-20 rounded-2xl"
                />
                <motion.div
                  aria-hidden="true"
                  style={{ background: glassLensBg, opacity: smoothLensOpacity }}
                  className="pointer-events-none absolute inset-0 z-10 rounded-2xl"
                />
              </>
            )}
            <div className="relative z-20">{front}</div>
            <span className="relative z-20 mt-3 flex items-center justify-end gap-1 text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>Chạm để xem chi tiết giải</span>
            </span>
          </div>

          {/* Back Face */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-white/25 bg-[#1C1F1E]/95 p-5 shadow-2xl backdrop-blur-xl"
          >
            {!reduced && (
              <motion.div
                aria-hidden="true"
                style={{ background: glassLensBg, opacity: smoothLensOpacity }}
                className="pointer-events-none absolute inset-0 z-10 rounded-2xl"
              />
            )}
            <div className="relative z-20 flex-1">{back}</div>
            <span className="relative z-20 mt-2 flex items-center justify-end gap-1 text-[10px] font-semibold tracking-wider text-[#D1D5DB] uppercase">
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>Chạm để lật lại</span>
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ============================================================================
 * 2. FAN CARD GALLERY — Fanned deck of posing / stage photos spreading on hover
 * ============================================================================ */
export interface FanPhotoItem {
  src: string;
  title: string;
  subtitle: string;
  tag: string;
}

interface FanCardGalleryProps {
  items: FanPhotoItem[];
  onSelect?: (index: number) => void;
  className?: string;
}

export function FanCardGallery({
  items,
  onSelect,
  className = "",
}: FanCardGalleryProps) {
  const { reduced } = useTactileMotion();
  const [isFanned, setIsFanned] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const count = items.length;
  const center = (count - 1) / 2;
  const restStepX = count > 6 ? 18 : 24;
  const restStepRotate = count > 6 ? 3 : 4.5;
  const fanStepX = count > 6 ? 78 : 92;
  const fanStepRotate = count > 6 ? 6.2 : 11;

  return (
    <>
      {/* Mobile-only (<768px): Smooth touch-scrollable horizontal snap strip */}
      <div
        className={`jelyos-no-scrollbar -mx-1 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 md:hidden ${className}`}
      >
        {items.map((item, idx) => (
          <button
            key={`mobile-fan-${item.src}`}
            type="button"
            onClick={() => onSelect?.(idx)}
            className="group relative aspect-[3/4] w-[168px] shrink-0 snap-center cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-[#141615] text-left shadow-xl active:scale-[0.98]"
          >
            <img
              src={item.src}
              alt={item.title}
              className="h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent"
            />
            <div data-keep-white="true" className="absolute inset-x-0 bottom-0 p-2.5">
              <span className="inline-block rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white uppercase backdrop-blur-sm">
                {item.tag}
              </span>
              <p className="mt-1 line-clamp-1 text-xs font-bold text-white">
                {item.title}
              </p>
              <p className="line-clamp-1 text-[10px] text-[#D1D5DB]">
                {item.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Desktop & Tablet (>=768px): Unchanged Hover Fan Card Deck */}
      <div
        onMouseEnter={() => setIsFanned(true)}
        onMouseLeave={() => {
          setIsFanned(false);
          setHoveredIdx(null);
        }}
        className={`relative hidden min-h-[300px] w-full items-center justify-center py-6 sm:min-h-[360px] md:flex ${className}`}
      >
        {items.map((item, idx) => {
          const offset = idx - center;
          const restRotate = offset * restStepRotate;
          const restX = offset * restStepX;
          const restY = Math.abs(offset) * 6;

          const fanRotate = offset * fanStepRotate;
          const fanX = offset * fanStepX;
          const fanY = Math.abs(offset) * 9;

          const isFocused = hoveredIdx === idx;

          return (
            <motion.button
              key={item.src}
              type="button"
              onClick={() => onSelect?.(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => {
                setIsFanned(true);
                setHoveredIdx(idx);
              }}
              animate={
                reduced
                  ? { x: offset * 60, y: 0, rotate: 0, scale: isFocused ? 1.04 : 1 }
                  : {
                      x: isFanned ? fanX : restX,
                      y: isFocused ? fanY - 22 : isFanned ? fanY : restY,
                      rotate: isFocused ? offset * 3 : isFanned ? fanRotate : restRotate,
                      scale: isFocused ? 1.07 : 1,
                    }
              }
              transition={SPRING_RUBBER}
              style={{
                zIndex: isFocused ? 30 : 10 + idx,
              }}
              className="group absolute aspect-[3/4] w-[165px] cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-[#141615] text-left shadow-2xl will-change-transform focus-visible:outline-2 focus-visible:outline-white sm:w-[205px]"
            >
              <img
                src={item.src}
                alt={item.title}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent"
              />
              <div data-keep-white="true" className="absolute inset-x-0 bottom-0 p-3">
                <span className="inline-block rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white uppercase backdrop-blur-sm">
                  {item.tag}
                </span>
                <p className="mt-1 line-clamp-1 text-xs font-bold text-white">
                  {item.title}
                </p>
                <p className="line-clamp-1 text-[10px] text-[#D1D5DB]">
                  {item.subtitle}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </>
  );
}

/* ============================================================================
 * 3. SWIPE TRANSFORMATION DECK — Draggable physics deck for student reviews
 * ============================================================================ */
interface SwipeTransformationDeckProps {
  testimonials: TestimonialDTO[];
}

export function SwipeTransformationDeck({
  testimonials,
}: SwipeTransformationDeckProps) {
  const { reduced } = useTactileMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  if (testimonials.length === 0) return null;

  const current = testimonials[index % testimonials.length];

  const paginate = (dir: number) => {
    setDirection(dir);
    setIndex((prev) => (prev + dir + testimonials.length) % testimonials.length);
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -75 || info.velocity.x < -400) {
      paginate(1);
    } else if (info.offset.x > 75 || info.velocity.x > 400) {
      paginate(-1);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#141615]/80 p-6 backdrop-blur-md lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
            Before / After Thực Tế · Kéo thẻ để chuyển
          </span>
          <h3 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            HỌC VIÊN LỘT XÁC CÙNG JELYOS COACHING
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={() => paginate(-1)}
            aria-label="Học viên trước"
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#0D0F0E]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </motion.button>
          <span className="font-numeric px-2 text-sm font-medium text-[#9CA3AF]">
            {index + 1} / {testimonials.length}
          </span>
          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={() => paginate(1)}
            aria-label="Học viên tiếp theo"
            className="flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#0D0F0E]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        </div>
      </div>

      {/* Stacked Depth Deck Area */}
      <div className="relative mt-6 overflow-hidden">
        {/* Background depth ghost card hint */}
        {testimonials.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-0 top-3 rounded-2xl border border-white/10 bg-white/[0.02] opacity-60"
          />
        )}

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={current.id}
            custom={direction}
            drag={reduced ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={handleDragEnd}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, x: direction * 90, rotate: direction * 2.5, scale: 0.97 }
            }
            animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -110, rotate: direction * -3, scale: 0.95 }
            }
            transition={SPRING_BOUNCY}
            className="relative z-10 grid cursor-grab items-center gap-8 rounded-2xl border border-white/10 bg-[#0D0F0E]/60 p-4 active:cursor-grabbing lg:grid-cols-12 lg:p-6"
          >
            {/* Before & After Photos */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0D0F0E]">
                <img
                  src={current.beforeImageUrl}
                  alt={`${current.clientName} - Before`}
                  draggable={false}
                  className="aspect-[4/5] w-full object-cover"
                />
                <span
                  data-keep-white="true"
                  className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-sm"
                >
                  Before
                </span>
              </div>
              <div className="relative overflow-hidden rounded-xl border border-white/25 bg-[#0D0F0E]">
                <img
                  src={current.afterImageUrl}
                  alt={`${current.clientName} - After`}
                  draggable={false}
                  className="aspect-[4/5] w-full object-cover"
                />
                <span
                  data-keep-white="true"
                  className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#0D0F0E] uppercase"
                >
                  After · {current.durationWeeks}W
                </span>
              </div>
            </div>

            {/* Client Feedback & Stats */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-white">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-white" aria-hidden="true" />
                  ))}
                </div>
                <LikeBurstButton
                  key={`like-${current.id}`}
                  initialCount={32 + (index * 11)}
                  label="Truyền cảm hứng"
                />
              </div>

              <blockquote className="mt-4 text-lg leading-relaxed font-normal text-white sm:text-xl">
                &ldquo;{current.quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div>
                  <p className="text-xl font-bold text-white">
                    {current.clientName}
                  </p>
                  <p className="text-sm text-[#9CA3AF]">
                    {current.programTitle} ·{" "}
                    <OdometerCounter
                      value={current.durationWeeks}
                      suffix=" Tuần"
                      trigger="mount"
                      className="font-semibold text-white"
                    />
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center">
                    <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                      Cân nặng
                    </p>
                    <p className="font-numeric text-sm font-bold text-white">
                      {current.startWeight}kg → {current.endWeight}kg
                    </p>
                  </div>
                  {current.bodyFatChange && (
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center">
                      <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                        Chuyển biến
                      </p>
                      <p className="font-numeric text-sm font-bold text-white">
                        {current.bodyFatChange}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Elastic Pagination Dots */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {testimonials.map((item, idx) => {
            const active = idx === index;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Xem học viên ${item.clientName}`}
                onClick={() => {
                  setDirection(idx > index ? 1 : -1);
                  setIndex(idx);
                }}
                className="flex h-6 cursor-pointer items-center justify-center px-1"
              >
                <motion.span
                  animate={{
                    width: active ? 26 : 8,
                    opacity: active ? 1 : 0.35,
                  }}
                  transition={SPRING_BOUNCY}
                  className="block h-2 rounded-full bg-white"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. SEGMENTED CONTROL — Spring sliding Tab Pill (shared layoutId)
 * ============================================================================ */
export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  badge?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className = "",
}: SegmentedControlProps<T>) {
  const { reduced } = useTactileMotion();

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0D0F0E]/85 p-1 backdrop-blur-md ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            data-active-pill-text={active ? "true" : undefined}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              active ? "text-[#0D0F0E]" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={reduced ? { duration: 0.14 } : SPRING_MORPH}
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
              />
            )}
            <span>{opt.label}</span>
            {opt.badge && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                  active ? "bg-black/10 text-[#0D0F0E]" : "bg-white/10 text-[#D1D5DB]"
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
