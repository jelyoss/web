"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { AchievementDTO } from "@/types/domain";
import {
  DotMatrixSpotlightBackdrop,
  FanCardGallery,
  MaskedHeadlineReveal,
  OdometerCounter,
  ReadAlongParagraph,
  ScrambleText,
  SpotlightCard,
  SPRING_BOUNCY,
  SPRING_GENTLE,
  SPRING_SNAPPY,
  WeightWaveText,
  WordRoll,
  type FanPhotoItem,
  useTactileMotion,
} from "@/components/motion";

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

const POSING_FAN_ITEMS: FanPhotoItem[] = [
  {
    src: "/images/posing/most-muscular.jpg",
    tag: "01 · MOST MUSCULAR",
    title: "Most Muscular (Crab Pose)",
    subtitle: "Striated Chest & Vascularity · 100% Natural",
  },
  {
    src: "/images/posing/front-lat-spread.jpg",
    tag: "02 · FRONT LAT SPREAD",
    title: "Front Lat Spread V-Taper",
    subtitle: "Độ rộng Xô & Cân đối Khung vai",
  },
  {
    src: "/images/posing/side-chest.jpg",
    tag: "03 · SIDE CHEST",
    title: "Classic Side Chest",
    subtitle: "Độ dày Ngực, Cầu vai & Bắp tay",
  },
  {
    src: "/images/posing/side-triceps.jpg",
    tag: "04 · SIDE TRICEPS",
    title: "Side Triceps & Midsection",
    subtitle: "Tay sau sắc nét & Cơ liên sườn",
  },
  {
    src: "/images/posing/abs-and-thighs.jpg",
    tag: "05 · ABS & THIGHS",
    title: "Abdominals & Thighs",
    subtitle: "Cơ bụng 6 múi khô nét & Đùi trước",
  },
  {
    src: "/images/stage-competition.jpg",
    tag: "06 · CONDITIONING",
    title: "Peak Week Dryness",
    subtitle: "Top 1 Junior · Top 2 Open",
  },
  {
    src: "/images/back-physique.jpg",
    tag: "07 · BACK DETAIL",
    title: "Posterior Chain Density",
    subtitle: "100% Natural Hypertrophy",
  },
];

const EMPTY_SUBSCRIBE = () => () => {};

export function AchievementsSection({
  achievements,
}: {
  achievements: AchievementDTO[];
}) {
  const { reduced } = useTactileMotion();
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const galleryPhotos: LightboxPhoto[] = [
    ...FEATURED_PHYSIQUE_CARDS,
    ...POSING_FAN_ITEMS.map((item) => ({
      src: item.src,
      title: item.title,
      subtitle: item.subtitle,
      badge: item.tag,
    })),
    ...achievements.map((a) => ({
      src: a.imageUrl,
      title: `${a.title} (${a.year})`,
      subtitle: `${a.competition} · ${a.rank}`,
    })),
  ];

  // Lock background scroll & handle keyboard navigation while Lightbox is open
  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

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
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIdx, galleryPhotos.length]);

  return (
    <section
      id="achievements"
      className="relative z-20 overflow-hidden border-t border-white/10 bg-[#0D0F0E] pt-20 pb-28 sm:pt-24 sm:pb-28 lg:py-28"
    >
      {/* Dynamic Spotlight & Dot-Matrix Parallax Backdrop (strictly behind cards & portrait photo) */}
      <DotMatrixSpotlightBackdrop
        variant="section"
        coordinateLabel="02 · CREDIBILITY MATRIX"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Balanced 2-Column Credibility Layout: Text Left + Single Stage Card Right */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Badge, WordRoll Heading & Read-Along Coaching Philosophy */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              <Medal className="h-3.5 w-3.5 text-white" aria-hidden="true" />
              <ScrambleText text="02 · CREDIBILITY & REAL PHYSIQUE" />
            </span>

            <MaskedHeadlineReveal className="mt-4">
              <h2 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-white uppercase sm:text-5xl">
                <WordRoll text="THÀNH TÍCH SÂN KHẤU &" />{" "}
                <span className="font-light text-[#9CA3AF]">
                  <WordRoll text="HÌNH THỂ THỰC TẾ" delay={0.14} />
                </span>
              </h2>
            </MaskedHeadlineReveal>

            {/* Read-Along Scroll-Illuminated Philosophy Paragraph */}
            <ReadAlongParagraph
              text="Kết quả thực tế trên sân khấu quốc tế cùng hơn 5 năm rèn luyện bền bỉ của Coach Nguyễn Trung Hậu là minh chứng rõ ràng nhất cho phương pháp Natural Bodybuilding khoa học — không đường tắt, tối ưu cơ sinh học, kiểm soát dinh dưỡng Macro chính xác và bền vững 100% tự nhiên."
              className="mt-5 max-w-xl text-base leading-relaxed font-medium text-white sm:text-lg"
            />

            {/* Hover Weight-Wave Slogan */}
            <div className="mt-5 inline-flex rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs tracking-wider text-[#D1D5DB] uppercase">
              <WeightWaveText text="KỶ LUẬT TẠO NÊN TỶ LỆ · KHOA HỌC TẠO NÊN KẾT QUẢ" />
            </div>
          </div>

          {/* Right Column: Single Stage Competition Card (Clean opaque reveal with generous spacing on narrow viewports) */}
          <div className="pb-4 sm:pb-6 lg:col-span-6 lg:pb-0">
            <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
              {FEATURED_PHYSIQUE_CARDS.map((card, idx) => (
                <motion.button
                  key={card.src}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={reduced ? { duration: 0.2 } : SPRING_GENTLE}
                  className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-[#141615] text-left shadow-2xl transition-colors duration-300 hover:border-white/35 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <div className="relative h-full w-full">
                    <Image
                      src={card.src}
                      alt={card.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 448px"
                      className="object-cover object-[50%_24%] transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Subtle Bottom Dark Gradient Overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
                  />

                  {/* Zoom Affordance Top-Right */}
                  <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors duration-200 group-hover:bg-white group-hover:text-[#0D0F0E]">
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </span>

                  {/* Minimalist White Editorial Labels */}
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
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Highlight Stat Bar with Spotlight Borders, Dot Reveal & Mechanical Odometer Counters */}
        <div className="mt-14 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-4 lg:grid-cols-4">
          <motion.div
            whileHover={reduced ? undefined : { y: -4 }}
            transition={SPRING_BOUNCY}
          >
            <SpotlightCard className="h-full rounded-2xl border border-white/10 bg-[#141615]/85 p-3.5 backdrop-blur-md transition-colors hover:border-white/25 sm:p-5">
              <Award className="h-5 w-5 text-white" aria-hidden="true" />
              <p className="mt-3 whitespace-nowrap text-[clamp(1.05rem,4.2vw,1.3rem)] font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                <OdometerCounter value={5} prefix="> " suffix=" NĂM" />
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
                Kinh nghiệm Natural Bodybuilding
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div
            whileHover={reduced ? undefined : { y: -4 }}
            transition={SPRING_BOUNCY}
          >
            <SpotlightCard className="h-full rounded-2xl border border-white/25 bg-[#141615]/90 p-3.5 backdrop-blur-md transition-colors hover:border-white/45 sm:p-5">
              <Medal className="h-5 w-5 text-white" aria-hidden="true" />
              <p className="mt-3 whitespace-nowrap text-[clamp(1rem,4.1vw,1.3rem)] font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                <OdometerCounter value={1} prefix="TOP " suffix=" JUNIOR" />
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
                Men&apos;s Bodybuilding Junior
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div
            whileHover={reduced ? undefined : { y: -4 }}
            transition={SPRING_BOUNCY}
          >
            <SpotlightCard className="h-full rounded-2xl border border-white/10 bg-[#141615]/85 p-3.5 backdrop-blur-md transition-colors hover:border-white/25 sm:p-5">
              <Sparkles className="h-5 w-5 text-white" aria-hidden="true" />
              <p className="mt-3 whitespace-nowrap text-[clamp(1.05rem,4.2vw,1.3rem)] font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                <OdometerCounter value={2} prefix="TOP " suffix=" OPEN" />
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
                Bantamweight Global Classic / NPC
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div
            whileHover={reduced ? undefined : { y: -4 }}
            transition={SPRING_BOUNCY}
          >
            <SpotlightCard className="h-full rounded-2xl border border-white/10 bg-[#141615]/85 p-3.5 backdrop-blur-md transition-colors hover:border-white/25 sm:p-5">
              <ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" />
              <p className="mt-3 whitespace-nowrap text-[clamp(1.05rem,4.2vw,1.3rem)] font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                <OdometerCounter value={100} suffix="%" />
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF] sm:text-sm">
                Giáo án cá nhân hóa 1-1
              </p>
            </SpotlightCard>
          </motion.div>
        </div>

        {/* Interactive Posing & Stage Fan Cards Gallery */}
        <div className="mt-14 overflow-hidden rounded-2xl border border-white/10 bg-[#141615]/75 px-4 pt-6 pb-4 backdrop-blur-md sm:px-6 sm:pt-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                Stage &amp; Posing Archive ·{" "}
                <span className="md:hidden">Chạm / Vuốt để khám phá</span>
                <span className="hidden md:inline">Di chuột để xòe quạt</span>
              </span>
              <h3 className="mt-1 text-xl font-extrabold text-white uppercase sm:text-2xl">
                BỘ SƯU TẬP POSING SÂN KHẤU TỰ NHIÊN
              </h3>
            </div>
            <span className="text-xs text-[#9CA3AF]">
              <span className="md:hidden">Chạm bất kỳ ảnh nào để phóng to</span>
              <span className="hidden md:inline">
                Nhấn bất kỳ ảnh nào để xem độ phân giải gốc
              </span>
            </span>
          </div>

          <FanCardGallery
            items={POSING_FAN_ITEMS}
            onSelect={(idx) => setLightboxIdx(idx + 1)}
          />
        </div>
      </div>

      {/* Full-Resolution Lightbox Modal rendered via React Portal at z-[9999] above all sections */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
              <motion.div
                key="achievements-lightbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightboxIdx(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/92 p-3 backdrop-blur-xl sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-label="Phóng to ảnh hình thể"
              >
                <motion.div
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  transition={SPRING_SNAPPY}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#141615]/95 p-3.5 shadow-2xl sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate text-base font-bold text-white sm:text-xl">
                        {galleryPhotos[lightboxIdx].title}
                      </h4>
                      <p className="line-clamp-2 text-xs text-[#9CA3AF] sm:text-sm">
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
                      className="max-h-[68dvh] w-auto max-w-full object-contain sm:max-h-[75vh]"
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + galleryPhotos.length) %
                            galleryPhotos.length
                        )
                      }
                      className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-white hover:bg-white hover:text-[#0D0F0E] sm:px-4 sm:text-sm"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Ảnh trước</span>
                    </button>
                    <span className="font-numeric text-xs text-[#9CA3AF] sm:text-sm">
                      {lightboxIdx + 1} / {galleryPhotos.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length)
                      }
                      className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-white hover:bg-white hover:text-[#0D0F0E] sm:px-4 sm:text-sm"
                    >
                      <span>Ảnh sau</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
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
