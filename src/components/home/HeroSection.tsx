"use client";

import React from "react";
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
} from "lucide-react";
import { motion } from "framer-motion";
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
  WeightWaveText,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";

export function HeroSection() {
  const { openCoachingModal, triggerSupplementTransition, setTdeeOpen } = useApp();
  const { reduced } = useTactileMotion();

  return (
    <div id="hero-stage-runway" className="pointer-events-none relative z-10 text-white">
      {/* Subtle perimeter dot-matrix & dynamic spotlight backdrop — center kept clear for 3D statue */}
      <DotMatrixSpotlightBackdrop
        variant="hero"
        coordinateLabel="01 · NATURAL RENAISSANCE"
        className="z-0 opacity-75"
      />

      {/* =====================================================================
       * STAGE 1 (0% -> 25%): HERO FULL-BODY FRONT 3/4 STANCE (-6°)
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
                        prefix={"Top\u00A0"}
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
                        prefix={"Top\u00A0"}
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
       * STAGE 2 (25% -> 55%): CLOSE-UP BICEPS & DELTS — HYPERTROPHY METHOD
       * Left editorial card leaves right/center-right stage wide open for 3D zoom
       * ===================================================================== */}
      <section
        aria-label="Phương pháp Hypertrophy Bắp tay và Cầu vai"
        className="relative z-10 flex min-h-[92svh] items-end pt-[38svh] pb-24 lg:min-h-[88vh] lg:items-center lg:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={reduced ? { duration: 0.2 } : SPRING_GENTLE}
            className="pointer-events-auto max-w-md"
          >
            <SpotlightCard className="rounded-2xl border border-white/15 bg-[#141615]/85 p-5 shadow-2xl backdrop-blur-md sm:p-7 lg:bg-[#141615]/78">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[10px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
                <Dumbbell className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <ScrambleText text="FOCUS 01 · HYPERTROPHY PRECISION" />
              </span>

              <MaskedHeadlineReveal className="mt-4">
                <h2 className="text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                  <WordRoll text="TỐI ƯU BẮP TAY &" />{" "}
                  <span className="font-light text-[#D1D5DB]">
                    <WordRoll text="CẦU VAI V-TAPER" delay={0.12} />
                  </span>
                </h2>
              </MaskedHeadlineReveal>

              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                Mọi bài tập trong giáo án Jelyos đều được lập trình theo lực căng
                cơ học (Mechanical Tension) và đường kháng lực chuẩn giải phẫu —
                tập trung cô lập cầu vai 3 bó và đỉnh bắp tay trước để tạo độ tách
                nét sắc sảo ngay cả khi hoàn toàn tự nhiên.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5">
                  <p className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                    Biên độ tăng tải
                  </p>
                  <p className="mt-1 text-base font-bold text-white sm:text-lg">
                    RIR 0–2 · Chuẩn Form
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5">
                  <p className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                    Chấm kỹ thuật
                  </p>
                  <p className="mt-1 text-base font-bold text-white sm:text-lg">
                    Video 1-1 Hàng Tuần
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
       * STAGE 3 (55% -> 80%): PAN DOWN CORE / ABS & NATURAL CONDITIONING
       * ===================================================================== */}
      <section
        aria-label="Kiểm soát Cơ bụng và Tỷ lệ hình thể"
        className="relative z-10 flex min-h-[92svh] items-end pt-[38svh] pb-24 lg:min-h-[85vh] lg:items-center lg:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={reduced ? { duration: 0.2 } : SPRING_GENTLE}
            className="pointer-events-auto max-w-md"
          >
            <SpotlightCard className="rounded-2xl border border-white/15 bg-[#141615]/85 p-5 shadow-2xl backdrop-blur-md sm:p-7 lg:bg-[#141615]/78">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[10px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
                <Flame className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <ScrambleText text="FOCUS 02 · CORE & CONDITIONING" />
              </span>

              <MaskedHeadlineReveal className="mt-4">
                <h2 className="text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                  <WordRoll text="CƠ BỤNG SẮC NÉT &" />{" "}
                  <span className="font-light text-[#D1D5DB]">
                    <WordRoll text="TỶ LỆ CÂN ĐỐI" delay={0.12} />
                  </span>
                </h2>
              </MaskedHeadlineReveal>

              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                Độ khô nét vùng cơ bụng và vòng eo gọn gàng đến từ chiến lược kiểm
                soát thâm hụt Calo thông minh kết hợp nạp{" "}
                <strong className="font-semibold text-white">
                  2.0–2.2g Protein/kg
                </strong>{" "}
                — giữ tối đa cơ nạc, loại bỏ mỡ dưới da và tuyệt đối không cắt ăn
                cực đoan.
              </p>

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
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* STAGE 4 EXIT BUFFER (80% -> 100%): Smooth 3D fade-out clearance before Section 02 */}
      <div aria-hidden="true" className="h-[24vh]" />
    </div>
  );
}
