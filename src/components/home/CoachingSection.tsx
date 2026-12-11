"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Crown, ArrowRight, Clock, X, Expand, CalendarCheck2, Flame } from "lucide-react";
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

type StatPlanTab = "online" | "12w" | "16w";
type PlanTrackFilter = "all" | "online" | "one-on-one";

function isOnlinePlan(pkg: CoachingPackageDTO): boolean {
  return (
    pkg.slug.includes("online") ||
    pkg.title.toLowerCase().includes("coaching online") ||
    (pkg.badge?.toLowerCase().includes("online") ?? false)
  );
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
  const [statTab, setStatTab] = useState<StatPlanTab>("12w");
  const [planFilter, setPlanFilter] = useState<PlanTrackFilter>("all");
  const [expandedPkg, setExpandedPkg] = useState<CoachingPackageDTO | null>(null);

  useEffect(() => {
    setCoachingPackages(packages);
  }, [packages, setCoachingPackages]);

  // Close expanded morph card on Escape
  useEffect(() => {
    if (!expandedPkg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpandedPkg(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedPkg]);

  const filteredPackages = useMemo(() => {
    if (planFilter === "online") {
      return packages.filter((p) => isOnlinePlan(p));
    }
    if (planFilter === "one-on-one") {
      return packages.filter((p) => !isOnlinePlan(p));
    }
    return packages;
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
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#0D0F0E] py-20 lg:py-28"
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
          className="mt-10 rounded-2xl border border-white/10 bg-[#141615]/82 p-6 backdrop-blur-md"
        >
          <StepProgressBar steps={ROADMAP_STEPS} activeStep={3} />
        </SpotlightCard>

        {/* Interactive Stat Card with Segmented Control (12 tuần / 16 tuần / Trọn gói) */}
        <SpotlightCard
          glint={false}
          className="mt-8 rounded-2xl border border-white/15 bg-[#141615]/88 p-6 backdrop-blur-md"
        >
          <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
            <div>
              <p className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                Thống kê chi phí &amp; tiến độ đầu tư
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                {statSummary.label}
              </h3>
            </div>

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

          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-4">
              <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                Tổng đầu tư dự kiến
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.totalPrice}
                  format="vnd"
                  suffix="₫"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-4">
              <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                Chi phí mỗi tuần
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.weeklyCost}
                  format="vnd"
                  suffix="₫"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-4">
              <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                Buổi Check-in 1-1
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                <OdometerCounter
                  value={statSummary.checkIns}
                  suffix=" lần"
                  trigger="mount"
                />
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-4">
              <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                Đợt tinh chỉnh Macro
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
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

        {/* Coaching Cards Grid with Shared layoutId Morph-to-Expand */}
        <div
          className={`mt-6 grid gap-6 ${
            filteredPackages.length === 1
              ? "mx-auto max-w-lg grid-cols-1"
              : filteredPackages.length === 4
              ? "md:grid-cols-2 xl:grid-cols-4"
              : "lg:grid-cols-3"
          }`}
        >
          {filteredPackages.map((pkg, idx) => {
            const highlighted = pkg.isHighlighted;
            return (
              <motion.article
                key={pkg.id}
                layoutId={reduced ? undefined : `coaching-card-${pkg.id}`}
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
                  e.currentTarget.style.setProperty("--card-spot-opacity", "1");
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.setProperty("--card-spot-opacity", "0");
                }}
                aria-label={`Xem chi tiết giáo án ${pkg.title}`}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white ${
                  highlighted
                    ? "border-white/35 bg-[#141615]/88 shadow-[0_0_50px_rgba(255,255,255,0.07)] hover:border-white/60"
                    : "border-white/10 bg-[#141615]/80 hover:border-white/30"
                }`}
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
                  </>
                )}
                <div className="flex flex-col">
                  {/* Fixed-height header zone so all 4 price rows align horizontally at exact 0px variance */}
                  <div className="flex flex-col md:min-h-[214px]">
                    {/* Top Badge & Duration */}
                    <div className="flex items-center justify-between gap-2">
                      {pkg.badge && (
                        <span
                          className={`inline-flex max-w-[74%] items-center gap-1 truncate rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                            highlighted
                              ? "bg-white text-[#0D0F0E]"
                              : "border border-white/15 bg-white/5 text-[#D1D5DB]"
                          }`}
                        >
                          {highlighted && (
                            <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />
                          )}
                          <span className="truncate">{pkg.badge}</span>
                        </span>
                      )}
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-[#9CA3AF]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <OdometerCounter
                          value={pkg.durationWeeks}
                          suffix={"\u00A0Tuần"}
                        />
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight text-white xl:text-[19px]">
                      {pkg.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
                      {pkg.subtitle}
                    </p>
                  </div>

                  {/* Aligned Price Row with Odometer (zero overflow / clipping) */}
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 border-y border-white/10 py-4">
                    <span className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-white xl:text-[26px]">
                      <OdometerCounter value={pkg.price} format="vnd" suffix="₫" />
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
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Expand Hint + Action Button */}
                <div className="mt-7 space-y-2.5">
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
                        highlighted
                          ? "bg-white text-[#0D0F0E] hover:bg-[#E5E7EB]"
                          : "border border-white/25 bg-transparent text-white hover:bg-white hover:text-[#0D0F0E]"
                      }`}
                    >
                      <span>Đăng ký tư vấn</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </MagneticWrapper>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Shared layoutId Morphing Expanded Syllabus Modal */}
      <AnimatePresence>
        {expandedPkg && (
          <motion.div
            key="expanded-coaching-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setExpandedPkg(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-lg"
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
                      {expandedPkg.durationWeeks} Tuần · Cá nhân hóa 1-1
                    </span>
                  </div>
                  <h3 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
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
      </AnimatePresence>
    </section>
  );
}
