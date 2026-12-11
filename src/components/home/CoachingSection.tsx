"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Crown,
  ArrowRight,
  Clock,
  X,
  Expand,
  CalendarCheck2,
  Flame,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import type { CoachingPackageDTO } from "@/types/domain";
import {
  DotMatrixSpotlightBackdrop,
  MagneticWrapper,
  MaskedHeadlineReveal,
  OdometerCounter,
  ScrambleText,
  SegmentedControl,
  SpotlightCard,
  SpotlightPill,
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_SNAPPY,
  StepProgressBar,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";

const EMPTY_SUBSCRIBE = () => () => {};

type StatPlanTab = "online" | "12w" | "16w";
type PlanTrackFilter = "all" | "online" | "one-on-one";

function isOnlinePlan(pkg: CoachingPackageDTO): boolean {
  return (
    pkg.slug.includes("online") ||
    pkg.title.toLowerCase().includes("coaching online") ||
    (pkg.badge?.toLowerCase().includes("online") ?? false)
  );
}

/**
 * Places the highlighted ("Best Option") package in the exact center slot
 * so it sits prominently between the flanking packages on both Desktop and Mobile.
 */
function orderWithBestOptionCentered(
  list: CoachingPackageDTO[]
): CoachingPackageDTO[] {
  if (list.length <= 2) return list;
  const bestIdx = list.findIndex((p) => p.isHighlighted);
  const targetIdx = bestIdx >= 0 ? bestIdx : Math.floor(list.length / 2);
  const bestPkg = list[targetIdx];
  const others = list.filter((_, idx) => idx !== targetIdx);
  const mid = Math.floor(list.length / 2);
  return [...others.slice(0, mid), bestPkg, ...others.slice(mid)];
}

const ROADMAP_STEPS = [
  {
    number: "01",
    title: "Đánh giá chỉ số",
    description: "Phân tích hình thể, tỷ lệ mỡ, lịch tập và thói quen ăn uống.",
  },
  {
    number: "02",
    title: "Giáo án cá nhân",
    description: "Lên lịch tập Hypertrophy & thực đơn Macro tối ưu từng gram.",
  },
  {
    number: "03",
    title: "Check-in hàng tuần",
    description: "Chỉnh form qua video, cập nhật calo và điều chỉnh tiến độ.",
  },
  {
    number: "04",
    title: "Cán mốc mục tiêu",
    description: "Đạt độ khô nét / tăng cơ tự nhiên bền vững không yo-yo.",
  },
];

export function CoachingSection({
  packages,
}: {
  packages: CoachingPackageDTO[];
}) {
  const { openCoachingModal, setCoachingPackages } = useApp();
  const { reduced } = useTactileMotion();
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [statTab, setStatTab] = useState<StatPlanTab>("12w");
  const [planFilter, setPlanFilter] = useState<PlanTrackFilter>("all");
  const [expandedPkg, setExpandedPkg] = useState<CoachingPackageDTO | null>(null);

  useEffect(() => {
    setCoachingPackages(packages);
  }, [packages, setCoachingPackages]);

  // Lock background scroll & close expanded morph card on Escape
  useEffect(() => {
    if (!expandedPkg) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpandedPkg(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expandedPkg]);

  const { showcasePackages, onlineTierPackages } = useMemo(() => {
    const online = packages.filter((p) => isOnlinePlan(p));
    const oneOnOne = packages.filter((p) => !isOnlinePlan(p));

    if (planFilter === "online") {
      return {
        showcasePackages: [] as CoachingPackageDTO[],
        onlineTierPackages: online.length > 0 ? online : packages.slice(0, 1),
      };
    }
    if (planFilter === "one-on-one") {
      return {
        showcasePackages: orderWithBestOptionCentered(
          oneOnOne.length > 0 ? oneOnOne : packages
        ),
        onlineTierPackages: [] as CoachingPackageDTO[],
      };
    }

    // "all": Put the 3 Coaching 1-1 plans in the symmetrical 3-column showcase with Best Option centered,
    // and display Coaching Online 990k as a clean horizontal entry-tier banner directly below.
    if (oneOnOne.length >= 2 && online.length >= 1) {
      return {
        showcasePackages: orderWithBestOptionCentered(oneOnOne),
        onlineTierPackages: online,
      };
    }
    return {
      showcasePackages: orderWithBestOptionCentered(packages),
      onlineTierPackages: [] as CoachingPackageDTO[],
    };
  }, [packages, planFilter]);

  const statSummary = useMemo(() => {
    const pkgOnline = packages.find((p) => isOnlinePlan(p));
    const pkg12 =
      packages.find((p) => !isOnlinePlan(p) && p.durationWeeks === 12) ??
      packages[0];
    const pkg16 =
      packages.find((p) => p.durationWeeks >= 16) ??
      packages[packages.length - 1] ??
      pkg12;

    const onlinePrice = pkgOnline?.price ?? 990000;
    const base12Price = pkg12?.price ?? 1990000;
    const base16Price = pkg16?.price ?? 3990000;

    if (statTab === "online") {
      return {
        label: "Coaching Online — Plan Tập Luyện 12 Tuần (Tự tập chủ động)",
        weeks: 12,
        totalPrice: onlinePrice,
        weeklyCost: Math.round(onlinePrice / 12),
        checkIns: 4,
        macroUpdates: 3,
      };
    }
    if (statTab === "12w") {
      return {
        label: "Coaching 1-1 · 12 Tuần (Lean Bulk / Cutting)",
        weeks: 12,
        totalPrice: base12Price,
        weeklyCost: Math.round(base12Price / 12),
        checkIns: 12,
        macroUpdates: 6,
      };
    }
    return {
      label: "Coaching 1-1 Chuyên Nghiệp · 16 Tuần (Contest Prep & Posing)",
      weeks: 16,
      totalPrice: base16Price,
      weeklyCost: Math.round(base16Price / 16),
      checkIns: 16,
      macroUpdates: 10,
    };
  }, [packages, statTab]);

  return (
    <section
      id="coaching"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#0D0F0E] pt-20 pb-28 lg:py-28"
    >
      {/* Dynamic Spotlight & Dot-Matrix Parallax Backdrop */}
      <DotMatrixSpotlightBackdrop
        variant="section"
        coordinateLabel="03 · COACHING PROTOCOL"
      />

      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="relative z-20 mx-auto max-w-3xl text-center">
          <SpotlightPill>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              <ScrambleText text="03 · COACHING PROGRAMS" />
            </span>
          </SpotlightPill>
          <MaskedHeadlineReveal className="mt-4">
            <h2 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-white uppercase sm:text-5xl">
              <WordRoll text="CHỌN LỘ TRÌNH CHINH PHỤC" />{" "}
              <span className="font-light text-[#9CA3AF]">
                <WordRoll text="HÌNH THỂ MỤC TIÊU" delay={0.14} />
              </span>
            </h2>
          </MaskedHeadlineReveal>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
            Mỗi gói Coaching đều được thiết kế giáo án riêng theo chỉ số cơ thể,
            lịch sinh hoạt và theo dõi check-in hàng tuần cùng Coach Nguyễn
            Trung Hậu. Nhấn vào từng thẻ để mở rộng toàn bộ giáo án.
          </p>
        </div>

        {/* 4-Step Animated Coaching Roadmap with Self-Drawing Connector Lines */}
        <SpotlightCard
          glint={false}
          className="mt-10 rounded-2xl border border-white/10 bg-[#141615]/82 p-5 backdrop-blur-md sm:p-6"
        >
          <StepProgressBar steps={ROADMAP_STEPS} activeStep={3} />
        </SpotlightCard>

        {/* Interactive Stat Card with Segmented Control (Online / 12 tuần / Chuyên nghiệp) */}
        <SpotlightCard
          glint={false}
          className="mt-8 rounded-2xl border border-white/15 bg-[#141615]/88 p-5 backdrop-blur-md sm:p-6"
        >
          <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
            <div>
              <p className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                Thống kê chi phí &amp; tiến độ đầu tư
              </p>
              <h3 className="mt-1 text-base font-bold text-white sm:text-lg">
                {statSummary.label}
              </h3>
            </div>

            <div className="jelyos-no-scrollbar max-w-full overflow-x-auto">
              <SegmentedControl<StatPlanTab>
                layoutId="coaching-duration-pill"
                value={statTab}
                onChange={setStatTab}
                options={[
                  { value: "online", label: "Coaching Online", badge: "990k" },
                  { value: "12w", label: "1-1 · 12 Tuần" },
                  { value: "16w", label: "Chuyên nghiệp" },
                ]}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5 sm:p-4">
              <p className="text-[10px] font-medium text-[#9CA3AF] uppercase sm:text-[11px]">
                Tổng đầu tư dự kiến
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[clamp(1.05rem,4.3vw,1.25rem)] font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.totalPrice}
                  format="vnd"
                  suffix="₫"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5 sm:p-4">
              <p className="text-[10px] font-medium text-[#9CA3AF] uppercase sm:text-[11px]">
                Chi phí mỗi tuần
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[clamp(1.05rem,4.3vw,1.25rem)] font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.weeklyCost}
                  format="vnd"
                  suffix="₫"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5 sm:p-4">
              <p className="text-[10px] font-medium text-[#9CA3AF] uppercase sm:text-[11px]">
                Buổi Check-in 1-1
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[clamp(1.05rem,4.3vw,1.25rem)] font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.checkIns}
                  suffix=" lần"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5 sm:p-4">
              <p className="text-[10px] font-medium text-[#9CA3AF] uppercase sm:text-[11px]">
                Đợt tinh chỉnh Macro
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[clamp(1.05rem,4.3vw,1.25rem)] font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.macroUpdates}
                  suffix=" chu kỳ"
                  trigger="mount"
                />
              </p>
            </div>
          </div>
        </SpotlightCard>

        {/* 2-Track Plan Category Switcher: Coaching Online vs Coaching 1-1 */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
              Phân loại lộ trình huấn luyện
            </p>
            <p className="mt-0.5 text-sm text-[#D1D5DB]">
              Chọn <strong className="text-white">Coaching Online</strong> (Plan
              tập luyện 990k) hoặc{" "}
              <strong className="text-white">Coaching 1-1</strong> đồng hành hàng
              tuần cùng Coach.
            </p>
          </div>

          <div className="jelyos-no-scrollbar max-w-full overflow-x-auto">
            <SegmentedControl<PlanTrackFilter>
              layoutId="coaching-track-filter-pill"
              value={planFilter}
              onChange={setPlanFilter}
              options={[
                { value: "all", label: "Tất cả gói" },
                { value: "online", label: "Coaching Online", badge: "990k" },
                { value: "one-on-one", label: "Coaching 1-1" },
              ]}
            />
          </div>
        </div>

        {/* Main Symmetrical 3-Column Showcase — Best Option Centered & Elevated (scale-105) */}
        {showcasePackages.length > 0 && (
          <div
            className={`mt-10 grid items-stretch gap-7 pt-2 pb-4 lg:gap-8 ${
              showcasePackages.length === 1
                ? "mx-auto max-w-lg grid-cols-1"
                : showcasePackages.length === 2
                ? "mx-auto max-w-4xl md:grid-cols-2"
                : "grid-cols-1 lg:grid-cols-3"
            }`}
          >
            {showcasePackages.map((pkg, idx) => {
              const isBestOption =
                pkg.isHighlighted ||
                (showcasePackages.every((p) => !p.isHighlighted) &&
                  idx === Math.floor(showcasePackages.length / 2));

              return (
                <div
                  key={pkg.id}
                  className={`relative flex flex-col transition-transform duration-300 ${
                    isBestOption
                      ? "z-10 my-2 scale-[1.02] lg:my-0 lg:scale-105"
                      : "z-0"
                  }`}
                >
                  {/* Floating Best Option Crown Ribbon anchored cleanly on top center edge */}
                  {isBestOption && (
                    <div className="pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2">
                      <span
                        data-best-option-badge="true"
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-300/60 bg-emerald-400 px-3.5 py-1 text-[10px] font-extrabold tracking-widest text-[#052e16] uppercase shadow-[0_8px_24px_rgba(16,185,129,0.4)]"
                      >
                        <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Best Option · Đề xuất tốt nhất</span>
                      </span>
                    </div>
                  )}

                  <motion.article
                    layoutId={reduced ? undefined : `coaching-card-${pkg.id}`}
                    data-best-option-card={isBestOption ? "true" : undefined}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={reduced ? undefined : { y: -5 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ ...SPRING_MORPH, delay: idx * 0.06 }}
                    onClick={() => setExpandedPkg(pkg)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setExpandedPkg(pkg);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (reduced) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty(
                        "--card-mx",
                        `${(e.clientX - rect.left).toFixed(1)}px`
                      );
                      e.currentTarget.style.setProperty(
                        "--card-my",
                        `${(e.clientY - rect.top).toFixed(1)}px`
                      );
                      e.currentTarget.style.setProperty(
                        "--card-spot-opacity",
                        "1"
                      );
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.setProperty(
                        "--card-spot-opacity",
                        "0"
                      );
                    }}
                    aria-label={`Xem chi tiết giáo án ${pkg.title}`}
                    className={`group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border backdrop-blur-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white ${
                      isBestOption
                        ? "border-emerald-400/60 bg-[#141615]/95 p-6 pt-8 ring-1 ring-emerald-400/30 sm:p-7 sm:pt-8"
                        : "border-white/10 bg-[#141615]/80 p-6 hover:border-white/30"
                    }`}
                  >
                    {/* Subtle emerald-platinum top illumination for Best Option */}
                    {isBestOption && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald-400/[0.09] to-transparent"
                        />
                      </>
                    )}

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
                      </>
                    )}

                    <div className="relative z-10 flex flex-col">
                      {/* Header zone so prices align cleanly across the 3-column grid */}
                      <div className="flex flex-col lg:min-h-[192px]">
                        {/* Top Badge & Duration */}
                        <div className="flex items-center justify-between gap-2">
                          {pkg.badge && (
                            <span
                              className={`inline-flex max-w-[74%] items-center gap-1 truncate rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                                isBestOption
                                  ? "border border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                                  : "border border-white/15 bg-white/5 text-[#D1D5DB]"
                              }`}
                            >
                              {isBestOption && (
                                <Sparkles
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{pkg.badge}</span>
                            </span>
                          )}
                          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-[#9CA3AF]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <OdometerCounter
                              value={pkg.durationWeeks}
                              suffix=" Tuần"
                            />
                          </span>
                        </div>

                        {/* Title & Subtitle */}
                        <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight text-white xl:text-[20px]">
                          {pkg.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
                          {pkg.subtitle}
                        </p>
                      </div>

                      {/* Aligned Price Row with Odometer */}
                      <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 border-y border-white/10 py-4">
                        <span className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-white xl:text-[28px]">
                          <OdometerCounter
                            value={pkg.price}
                            format="vnd"
                            suffix="₫"
                          />
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-xs font-medium text-[#9CA3AF]">
                          / {pkg.durationWeeks} tuần
                        </span>
                      </div>

                      {/* Features List */}
                      <ul className="mt-5 space-y-3">
                        {pkg.features.map((feat, fIdx) => (
                          <li
                            key={fIdx}
                            className="flex items-start gap-2.5 text-sm text-[#D1D5DB]"
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                isBestOption
                                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                                  : "border-white/15 bg-white/5 text-white"
                              }`}
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Expand Hint + Action Button */}
                    <div className="relative z-10 mt-7 space-y-2.5">
                      <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF] transition-colors group-hover:text-white">
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Nhấn thẻ để mở rộng chi tiết giáo án</span>
                      </div>

                      <MagneticWrapper strength={0.2} className="w-full">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCoachingModal(pkg);
                          }}
                          className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white ${
                            isBestOption
                              ? "bg-white text-[#0D0F0E] shadow-[0_8px_24px_rgba(255,255,255,0.18)] hover:bg-[#E5E7EB]"
                              : "border border-white/25 bg-transparent text-white hover:bg-white hover:text-[#0D0F0E]"
                          }`}
                        >
                          <span>
                            {isBestOption
                              ? "Chọn gói Best Option"
                              : "Đăng ký tư vấn"}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </MagneticWrapper>
                    </div>
                  </motion.article>
                </div>
              );
            })}
          </div>
        )}

        {/* Coaching Online 990k Entry Tier (Compact Horizontal Card in "all" view, centered card in "online" view) */}
        {onlineTierPackages.length > 0 && (
          <div
            className={`${
              showcasePackages.length > 0
                ? "mt-8"
                : "mx-auto mt-8 max-w-2xl"
            } space-y-4`}
          >
            {onlineTierPackages.map((pkg) => (
              <motion.article
                key={pkg.id}
                layoutId={reduced ? undefined : `coaching-card-${pkg.id}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={reduced ? undefined : { y: -3 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={SPRING_MORPH}
                onClick={() => setExpandedPkg(pkg)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setExpandedPkg(pkg);
                  }
                }}
                aria-label={`Xem chi tiết giáo án ${pkg.title}`}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#141615]/85 p-5 backdrop-blur-md transition-colors hover:border-white/35 sm:p-6 lg:p-7"
              >
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  {/* Left: Badge, Title, Subtitle & Price */}
                  <div className="lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {pkg.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-[#D1D5DB] uppercase">
                          {pkg.badge}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9CA3AF]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <OdometerCounter
                          value={pkg.durationWeeks}
                          suffix=" Tuần"
                        />
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-white sm:text-xl">
                      {pkg.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
                      {pkg.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
                      <span className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        <OdometerCounter
                          value={pkg.price}
                          format="vnd"
                          suffix="₫"
                        />
                      </span>
                      <span className="text-xs font-medium text-[#9CA3AF]">
                        / {pkg.durationWeeks} tuần · Tự tập chủ động
                      </span>
                    </div>
                  </div>

                  {/* Middle: Features Grid */}
                  <ul className="grid gap-2.5 sm:grid-cols-2 lg:col-span-5">
                    {pkg.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2 text-xs text-[#D1D5DB] sm:text-sm"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Right: CTA */}
                  <div className="flex flex-col gap-2 lg:col-span-2">
                    <MagneticWrapper strength={0.18} className="w-full">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCoachingModal(pkg);
                        }}
                        className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-transparent px-4 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#0D0F0E] sm:text-sm"
                      >
                        <span>Đăng ký ngay</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    </MagneticWrapper>
                    <span className="flex items-center justify-center gap-1 text-[10px] font-medium text-[#9CA3AF] group-hover:text-white">
                      <Expand className="h-3 w-3" aria-hidden="true" />
                      <span>Xem chi tiết</span>
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Shared layoutId Morphing Expanded Syllabus Modal via React Portal (z-[9999]) */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {expandedPkg && (
              <motion.div
                key="expanded-coaching-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setExpandedPkg(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/82 p-3 backdrop-blur-lg sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-label={`Chi tiết giáo án ${expandedPkg.title}`}
              >
                <motion.div
                  layoutId={reduced ? undefined : `coaching-card-${expandedPkg.id}`}
                  transition={SPRING_MORPH}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl border border-white/25 bg-[#141615] p-5 shadow-2xl sm:max-h-[90dvh] sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {expandedPkg.badge && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0D0F0E] uppercase">
                            <Crown className="h-3 w-3" aria-hidden="true" />
                            {expandedPkg.badge}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[#D1D5DB]">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {expandedPkg.durationWeeks} Tuần · Cá nhân hóa
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-extrabold text-white sm:text-3xl">
                        {expandedPkg.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#9CA3AF]">
                        {expandedPkg.subtitle}
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={reduced ? undefined : { scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setExpandedPkg(null)}
                      aria-label="Đóng chi tiết giáo án"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white hover:text-[#0D0F0E]"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  {/* Price & Protocol Summary */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-[#0D0F0E] p-4">
                      <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                        Học phí trọn gói
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-white">
                        <OdometerCounter
                          value={expandedPkg.price}
                          format="vnd"
                          suffix="₫"
                          trigger="mount"
                        />
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0D0F0E] p-4">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-[#9CA3AF] uppercase">
                        <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Tần suất Check-in
                      </p>
                      <p className="mt-1 text-lg font-bold text-white">
                        Mỗi Chủ Nhật ({expandedPkg.durationWeeks} lần)
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0D0F0E] p-4">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-[#9CA3AF] uppercase">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        Kiểm soát Macro
                      </p>
                      <p className="mt-1 text-lg font-bold text-white">
                        Protein 2.0–2.2g/kg
                      </p>
                    </div>
                  </div>

                  {/* Full Syllabus Description */}
                  <div className="mt-6 rounded-2xl border border-white/10 bg-[#0D0F0E]/75 p-5">
                    <h4 className="text-xs font-bold tracking-widest text-[#D1D5DB] uppercase">
                      Chi tiết giáo án &amp; lộ trình huấn luyện
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#D1D5DB]">
                      {expandedPkg.description}
                    </p>

                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {expandedPkg.features.map((feat, i) => (
                        <motion.li
                          key={i}
                          initial={reduced ? undefined : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ ...SPRING_BOUNCY, delay: i * 0.04 }}
                          className="flex items-start gap-2 text-sm text-white"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#0D0F0E]">
                            <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                          </span>
                          <span>{feat}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedPkg(null)}
                      className="min-h-[46px] cursor-pointer rounded-full border border-white/20 px-5 text-sm font-medium text-[#D1D5DB] hover:bg-white/10 hover:text-white"
                    >
                      Đóng lại
                    </button>
                    <MagneticWrapper strength={0.22}>
                      <button
                        type="button"
                        onClick={() => {
                          const target = expandedPkg;
                          setExpandedPkg(null);
                          openCoachingModal(target);
                        }}
                        className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#0D0F0E] hover:bg-[#E5E7EB]"
                      >
                        <span>Đăng ký gói này ngay</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </MagneticWrapper>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
