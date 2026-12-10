"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Award,
  Medal,
  ShieldCheck,
  Sparkles,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { stageMorphBridge } from "@/lib/stageMorphBridge";
import type { AchievementDTO, TestimonialDTO } from "@/types/domain";

interface LightboxPhoto {
  src: string;
  title: string;
  subtitle: string;
  badge?: string;
}

const FEATURED_PHYSIQUE_CARDS: LightboxPhoto[] = [
  {
    src: "/images/stage-competition.jpg",
    badge: "NPC NATURAL · STAGE VERIFIED",
    title: "Top 1 Men's Bodybuilding Junior & Top 2 Open Bantamweight",
    subtitle:
      "Hình thể thi đấu thực tế 100% tự nhiên (Natural), kiểm chứng độ khô nét và tỷ lệ cân đối dưới ánh đèn sân khấu quốc tế.",
  },
];

export function AchievementsSection({
  achievements,
  testimonials,
}: {
  achievements: AchievementDTO[];
  testimonials: TestimonialDTO[];
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);
  const stageCardRef = useRef<HTMLButtonElement>(null);

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end start"],
  });

  // 2D stage photo crossfades in (0 -> 1) right as the card reaches center of viewport
  const photoOpacity = useTransform(scrollYProgress, [0.18, 0.42], [0, 1]);
  const photoScale = useTransform(scrollYProgress, [0.18, 0.44], [1.38, 1.26]);
  const photoBlur = useTransform(
    scrollYProgress,
    [0.18, 0.42],
    ["blur(12px)", "blur(0px)"]
  );
  const blendGlowOpacity = useTransform(
    scrollYProgress,
    [0.14, 0.3, 0.46],
    [0, 1, 0]
  );
  // 3D morph curve: docks into 2D frame when centered (0.42), stays docked until 0.62, reappears by 0.88
  const morphCurve = useTransform(
    scrollYProgress,
    [0.12, 0.42, 0.62, 0.88],
    [0, 1, 1, 0]
  );

  useEffect(() => {
    const updateCardMetrics = () => {
      const el = stageCardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      stageMorphBridge.cardMetrics = {
        normX: (rect.left + rect.width * 0.5) / vw,
        normY: (rect.top + rect.height * 0.5) / vh,
        normHeight: rect.height / vh,
      };
    };

    updateCardMetrics();
    const unsubMorph = morphCurve.on("change", (val) => {
      stageMorphBridge.morphAmount = val;
      updateCardMetrics();
    });

    window.addEventListener("scroll", updateCardMetrics, { passive: true });
    window.addEventListener("resize", updateCardMetrics);
    return () => {
      unsubMorph();
      window.removeEventListener("scroll", updateCardMetrics);
      window.removeEventListener("resize", updateCardMetrics);
      stageMorphBridge.morphAmount = 0;
    };
  }, [morphCurve]);

  const galleryPhotos: LightboxPhoto[] = [
    ...FEATURED_PHYSIQUE_CARDS,
    ...achievements.map((a) => ({
      src: a.imageUrl,
      title: `${a.title} (${a.year})`,
      subtitle: `${a.competition} · ${a.rank}`,
    })),
  ];

  // Close Lightbox on Escape key
  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length
        );
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIdx, galleryPhotos.length]);

  const activeTestimonial =
    testimonials.length > 0
      ? testimonials[slideIdx % testimonials.length]
      : null;

  const prevSlide = () => {
    if (testimonials.length === 0) return;
    setSlideIdx(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const nextSlide = () => {
    if (testimonials.length === 0) return;
    setSlideIdx((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <section
      id="achievements"
      className="relative z-20 border-t border-white/10 bg-[#0D0F0E]/65 py-20 backdrop-blur-[2px] lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Balanced 2-Column Credibility Layout: Text Left + Single Stage Card Right */}
        <div
          ref={galleryRef}
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
        >
          {/* Left Column: Badge, Heading & Description Stacked Cleanly */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              <Medal className="h-3.5 w-3.5 text-white" aria-hidden="true" />
              02 · CREDIBILITY &amp; REAL PHYSIQUE
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              THÀNH TÍCH SÂN KHẤU &amp;{" "}
              <span className="font-light text-[#9CA3AF]">HÌNH THỂ THỰC TẾ</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Kết quả trên sân khấu quốc tế và sự lột xác của học viên là minh
              chứng rõ ràng nhất cho phương pháp Natural Bodybuilding khoa học,
              kiểm chứng độ khô nét và tỷ lệ cân đối 100% tự nhiên.
            </p>
          </div>

          {/* Right Column: Single Stage Competition Card (3D-to-2D Morph Target) */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
              {FEATURED_PHYSIQUE_CARDS.map((card, idx) => (
                <button
                  key={card.src}
                  ref={stageCardRef}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#141615]/75 text-left shadow-2xl transition-colors duration-300 hover:border-white/35 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <motion.div
                    style={{
                      opacity: photoOpacity,
                      scale: photoScale,
                      filter: photoBlur,
                    }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={card.src}
                      alt={card.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 448px"
                      className="object-cover object-[50%_28%] transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </motion.div>

                  {/* Dual-layer Warm Studio Rim-Glow Pulse during 3D -> 2D Crossfade */}
                  <motion.div
                    aria-hidden="true"
                    style={{ opacity: blendGlowOpacity }}
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,237,213,0.34),rgba(217,119,6,0.12)_42%,transparent_72%)]"
                  />

                  {/* Subtle Bottom Dark Gradient Overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                  />

                  {/* Zoom Affordance Top-Right */}
                  <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors duration-200 group-hover:bg-white group-hover:text-[#0D0F0E]">
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </span>

                  {/* Minimalist White Editorial Labels (kept white over dark photo gradient) */}
                  <div
                    data-keep-white="true"
                    className="absolute inset-x-0 bottom-0 p-6 sm:p-7"
                  >
                    {card.badge && (
                      <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-widest text-white uppercase backdrop-blur-md">
                        {card.badge}
                      </span>
                    )}
                    <h3 className="mt-3 text-xl font-bold leading-snug text-white sm:text-2xl">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#D1D5DB]">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Highlight Stat Bar */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#141615]/75 p-5 backdrop-blur-md">
            <Award className="h-5 w-5 text-white" aria-hidden="true" />
            <p className="font-numeric mt-3 text-3xl font-bold text-white">
              &gt; 5 NĂM
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Kinh nghiệm Natural Bodybuilding
            </p>
          </div>

          <div className="rounded-2xl border border-white/25 bg-[#141615]/80 p-5 backdrop-blur-md">
            <Medal className="h-5 w-5 text-white" aria-hidden="true" />
            <p className="font-numeric mt-3 text-3xl font-bold text-white">
              TOP 1 JUNIOR
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Men&apos;s Bodybuilding Junior
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141615]/75 p-5 backdrop-blur-md">
            <Sparkles className="h-5 w-5 text-white" aria-hidden="true" />
            <p className="font-numeric mt-3 text-3xl font-bold text-white">
              TOP 2 OPEN
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Bantamweight Global Classic / NPC
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141615]/75 p-5 backdrop-blur-md">
            <ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" />
            <p className="font-numeric mt-3 text-3xl font-bold text-white">
              100%
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Giáo án cá nhân hóa 1-1
            </p>
          </div>
        </div>

        {/* Before / After Student Transformation Slider */}
        {activeTestimonial && (
          <div className="mt-14 rounded-2xl border border-white/10 bg-[#141615]/80 p-6 backdrop-blur-md lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                  Before / After Thực Tế
                </span>
                <h3 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  HỌC VIÊN LỘT XÁC CÙNG JELYOS COACHING
                </h3>
              </div>

              {/* Slider Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Học viên trước"
                  className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="font-numeric px-2 text-sm font-medium text-[#9CA3AF]">
                  {slideIdx + 1} / {testimonials.length}
                </span>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Học viên tiếp theo"
                  className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
              {/* Before & After Photos */}
              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D0F0E]">
                  <img
                    src={activeTestimonial.beforeImageUrl}
                    alt={`${activeTestimonial.clientName} - Before`}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-xl border border-white/25 bg-[#0D0F0E]">
                  <img
                    src={activeTestimonial.afterImageUrl}
                    alt={`${activeTestimonial.clientName} - After`}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              </div>

              {/* Client Feedback & Stats */}
              <div className="lg:col-span-6">
                <div className="flex items-center gap-1 text-white">
                  {Array.from({ length: activeTestimonial.rating }).map(
                    (_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-white"
                        aria-hidden="true"
                      />
                    )
                  )}
                </div>

                <blockquote className="mt-4 text-lg leading-relaxed font-normal text-white sm:text-xl">
                  &ldquo;{activeTestimonial.quote}&rdquo;
                </blockquote>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="text-xl font-bold text-white">
                      {activeTestimonial.clientName}
                    </p>
                    <p className="text-sm text-[#9CA3AF]">
                      {activeTestimonial.programTitle} ·{" "}
                      {activeTestimonial.durationWeeks} Tuần
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center">
                      <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                        Cân nặng
                      </p>
                      <p className="font-numeric text-sm font-bold text-white">
                        {activeTestimonial.startWeight}kg →{" "}
                        {activeTestimonial.endWeight}kg
                      </p>
                    </div>
                    {activeTestimonial.bodyFatChange && (
                      <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-center">
                        <p className="text-[11px] font-medium text-[#9CA3AF] uppercase">
                          Chuyển biến
                        </p>
                        <p className="font-numeric text-sm font-bold text-white">
                          {activeTestimonial.bodyFatChange}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Minimalist Full-Resolution Lightbox Modal (Escape & X to close) */}
      {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Phóng to ảnh hình thể"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl border border-white/15 bg-[#141615]/95 p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-lg font-bold text-white sm:text-xl">
                  {galleryPhotos[lightboxIdx].title}
                </h4>
                <p className="text-xs text-[#9CA3AF] sm:text-sm">
                  {galleryPhotos[lightboxIdx].subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Đóng Lightbox"
                className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#0D0F0E]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black">
              <img
                src={galleryPhotos[lightboxIdx].src}
                alt={galleryPhotos[lightboxIdx].title}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + galleryPhotos.length) %
                      galleryPhotos.length
                  )
                }
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-white hover:bg-white hover:text-[#0D0F0E]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Ảnh trước</span>
              </button>
              <span className="font-numeric text-sm text-[#9CA3AF]">
                {lightboxIdx + 1} / {galleryPhotos.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length)
                }
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-white hover:bg-white hover:text-[#0D0F0E]"
              >
                <span>Ảnh sau</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
