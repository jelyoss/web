"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  CalendarCheck2,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  Flame,
  HeartPulse,
  Layers,
  Maximize2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Watch,
  X,
} from "lucide-react";
import {
  MagneticWrapper,
  OdometerCounter,
  ReadAlongParagraph,
  SPRING_MORPH,
  SPRING_SNAPPY,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";
import { WearOsWatchMockup } from "./WearOsWatchMockup";
import { PhoneMockup } from "./PhoneMockup";

export const OPENGYM_LINKS = {
  downloadApk: "https://github.com/DuarteSantos8/openGym/releases",
  githubRepo: "https://github.com/DuarteSantos8/openGym",
  wearOsDocs:
    "https://github.com/DuarteSantos8/openGym/blob/main/docs/WEAR_OS.md",
} as const;

const DESIGNBOOKMARK_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
};

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

interface BentoStatBadge {
  value: number;
  format?: "plain" | "vnd" | "comma";
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

interface BentoFeature {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  colSpan: string;
  stat: BentoStatBadge;
  marqueeItems?: string[];
  marqueeReverse?: boolean;
}

const BENTO_FEATURES: BentoFeature[] = [
  {
    id: "heatmap",
    eyebrow: "01 · MUSCLE HEATMAP",
    title: "Bản đồ nhiệt nhóm cơ theo từng tuần",
    description:
      "Trực quan hóa chính xác số set hiệu quả trên từng nhóm cơ (Quads, Glutes, Chest, Lats, Delts...) bằng sơ đồ nhiệt màu. Học viên Jelyos nhìn vào là biết ngay nhóm cơ nào đang thiếu kích thích hay chuẩn bị quá tải để tối ưu volume kịp thời.",
    image: "/images/opengym/heatmap.jpg",
    imageAlt: "Bản đồ nhiệt nhóm cơ Muscle Heatmap trong ứng dụng OpenGym",
    highlights: ["Đếm Effective Sets/tuần", "Cân bằng trước – sau", "Tránh Junk Volume"],
    colSpan: "lg:col-span-7",
    stat: {
      value: 2,
      prefix: "0-",
      suffix: " RIR",
      format: "plain",
      label: "Vùng volume chuẩn Hypertrophy",
    },
    marqueeItems: [
      "Quads · 14 sets",
      "Glutes · 12 sets",
      "Upper Chest · 10 sets",
      "Lats · 14 sets",
      "Side Delts · 16 sets",
      "Hamstrings · 10 sets",
      "Biceps · 12 sets",
      "Triceps · 12 sets",
    ],
  },
  {
    id: "effort",
    eyebrow: "02 · EFFORT TRACKING",
    title: "Chấm cường độ RIR 0–4+ chuẩn khoa học",
    description:
      "Ghi nhận trực tiếp Reps in Reserve (RIR) cho từng hiệp tập với sai số kiểm soát tinh vi — khớp tuyệt đối với giáo án Hypertrophy 0–2 RIR của Coach Nguyễn Trung Hậu.",
    image: "/images/opengym/effort.jpg",
    imageAlt: "Giao diện chấm mức độ gắng sức RIR 0 đến 4+ trong OpenGym",
    highlights: ["Khớp giáo án 0–2 RIR", "Kiểm soát độ mỏi CNS"],
    colSpan: "lg:col-span-5",
    stat: {
      value: 0.1,
      decimals: 1,
      suffix: " RIR",
      format: "plain",
      label: "Độ tinh chuẩn cường độ set",
    },
  },
  {
    id: "progression",
    eyebrow: "03 · SMART OVERLOAD",
    title: "Tự động tăng tạ & Công tắc Deload",
    description:
      "Cơ chế Linear Progression tự động nâng mức tạ cho buổi tới khi bạn chạm đủ rep mục tiêu, đi kèm công tắc Deload thông minh giúp cơ thể hồi phục hệ thần kinh đúng chu kỳ.",
    image: "/images/opengym/plan.jpg",
    imageAlt: "Kế hoạch tập tự động tăng tạ và Deload trong OpenGym",
    highlights: ["Auto Linear Progression", "Deload 1 chạm"],
    colSpan: "lg:col-span-4",
    stat: {
      value: 140,
      suffix: " kg",
      format: "plain",
      label: "Mốc tải nặng theo dõi tự động",
    },
  },
  {
    id: "exercises",
    eyebrow: "04 · EXERCISE LIBRARY",
    title: "Kho 5.632 bài tập có hình động",
    description:
      "Thư viện bài tập cực lớn hỗ trợ lọc nhanh theo nhóm cơ, dụng cụ (Barbell, Dumbbell, Machine, Cable) kèm minh họa chuyển động và cho phép tự tạo bài tập riêng.",
    image: "/images/opengym/exercises.jpg",
    imageAlt: "Kho 5.632 bài tập có hình minh họa trong OpenGym",
    highlights: ["Lọc nhóm cơ & dụng cụ", "Tự tạo bài tập riêng"],
    colSpan: "lg:col-span-4",
    stat: {
      value: 5632,
      format: "comma",
      suffix: "+",
      label: "Bài tập có hình minh họa",
    },
    marqueeItems: [
      "Sled Hack Squat",
      "Incline DB Press",
      "Lat Pulldown",
      "Cable Lateral Raise",
      "Romanian Deadlift",
      "Chest-Supported Row",
      "Bayesian Curl",
      "Weighted Dip",
    ],
    marqueeReverse: true,
  },
  {
    id: "stats",
    eyebrow: "05 · VOLUME & STREAK",
    title: "Thống kê tổng tạ & Chuỗi tập",
    description:
      "Tổng hợp tổng khối lượng tạ đã nâng (Total Volume), chuỗi ngày tập bền bỉ hàng tuần (Streak) và cấp độ tiến bộ giúp duy trì kỷ luật suốt lộ trình 12–16 tuần.",
    image: "/images/opengym/stats.jpg",
    imageAlt: "Thống kê tổng khối lượng tạ và chuỗi buổi tập trong OpenGym",
    highlights: ["Tổng Volume tạ (kg)", "Streak & Level tiến bộ"],
    colSpan: "lg:col-span-4",
    stat: {
      value: 15180,
      format: "comma",
      suffix: " kg",
      label: "Tổng khối lượng tạ mỗi tuần",
    },
  },
];

const RADIAL_BURST_ITEMS = [
  { id: "rb-1", label: "Tạ 140 kg", icon: Dumbbell, angleDeg: -90 },
  { id: "rb-2", label: "0-2 RIR", icon: Activity, angleDeg: -54 },
  { id: "rb-3", label: "Muscle Heatmap", icon: Flame, angleDeg: -18 },
  { id: "rb-4", label: "5,632 Bài tập", icon: Layers, angleDeg: 18 },
  { id: "rb-5", label: "Auto Overload", icon: TrendingUp, angleDeg: 54 },
  { id: "rb-6", label: "Deload 1 chạm", icon: RefreshCw, angleDeg: 90 },
  { id: "rb-7", label: "Đồng hồ Wear OS", icon: Watch, angleDeg: 126 },
  { id: "rb-8", label: "Nhịp tim BPM", icon: HeartPulse, angleDeg: 162 },
  { id: "rb-9", label: "Đếm giờ nghỉ", icon: Timer, angleDeg: 198 },
  { id: "rb-10", label: "100% Open-Source", icon: ShieldCheck, angleDeg: 234 },
];

const SLIDE_OUT_WEAR_CARDS = [
  {
    id: "so-weight",
    side: "left" as const,
    row: "top" as const,
    range: [0.1, 0.54] as [number, number],
    badge: "140KG × 10",
    title: "Chỉnh tạ 140kg & Chốt set 1 chạm",
    desc: "Xoay núm vặn chỉnh mức tạ, số rep, đối chiếu ngay Last time (140×8) rồi bấm Done tức thì.",
    icon: Dumbbell,
  },
  {
    id: "so-heart",
    side: "left" as const,
    row: "bottom" as const,
    range: [0.22, 0.66] as [number, number],
    badge: "LIVE BPM",
    title: "Đo nhịp tim thực trên màn hình set",
    desc: "Theo dõi nhịp tim BPM liên tục giữa các hiệp tập nặng để biết chính xác lúc cơ thể sẵn sàng.",
    icon: HeartPulse,
  },
  {
    id: "so-timer",
    side: "right" as const,
    row: "top" as const,
    range: [0.14, 0.58] as [number, number],
    badge: "AUTO REST",
    title: "Tự động đếm giờ nghỉ & báo rung",
    desc: "Ngay sau khi chạm Done, đồng hồ tự đếm ngược chuẩn giáo án và rung nhẹ trên cổ tay khi hết giờ.",
    icon: Timer,
  },
  {
    id: "so-phonefree",
    side: "right" as const,
    row: "bottom" as const,
    range: [0.26, 0.7] as [number, number],
    badge: "HANDS-FREE",
    title: "Không cần cầm điện thoại",
    desc: "Cất điện thoại gọn trong túi tập, tránh xao nhãng tin nhắn và giữ tập trung tối đa cho buổi Hypertrophy.",
    icon: Watch,
  },
];

const WATCH_SHOWCASE_ITEMS = [
  {
    id: "watch-list",
    step: "01",
    badge: "WORKOUT QUEUE",
    title: "Danh sách bài tập ngay trên cổ tay",
    description:
      "Xem trọn lịch bài tập, số set hoàn thành và chuyển bài tức thì ngay trên mặt Đồng hồ Wear OS.",
    src: "/images/opengym/watch-list.png",
    alt: "Danh sách bài tập OpenGym trên Đồng hồ Wear OS",
    finish: "titanium" as const,
    icon: Layers,
  },
  {
    id: "watch-timer",
    step: "02",
    badge: "REST TIMER & BPM",
    title: "Đếm giờ nghỉ tự động & Nhịp tim thực",
    description:
      "Tự bật đếm ngược ngay sau khi chốt set, đo nhịp tim BPM và rung báo nhẹ khi tới hiệp kế tiếp.",
    src: "/images/opengym/watch-timer.png",
    alt: "Đếm giờ nghỉ tự động và nhịp tim OpenGym trên Đồng hồ Wear OS",
    finish: "graphite" as const,
    icon: Timer,
  },
];

const FLOATING_ORBIT_ICONS = [
  {
    id: "dumbbell",
    label: "Tạ & Overload",
    icon: Dumbbell,
    posClass: "left-[3%] top-[10%] sm:left-[4%] sm:top-[13%] lg:left-[5%] lg:top-[14%]",
    originX: -280,
    originY: -190,
    rotateStart: -12,
  },
  {
    id: "rir",
    label: "Biểu đồ RIR",
    icon: BarChart3,
    posClass: "right-[3%] top-[10%] sm:right-[4%] sm:top-[13%] lg:right-[5%] lg:top-[14%]",
    originX: 280,
    originY: -190,
    rotateStart: 10,
  },
  {
    id: "heart",
    label: "Nhịp tim BPM",
    icon: HeartPulse,
    posClass: "left-[3%] bottom-[13%] sm:left-[4%] sm:bottom-[15%] lg:left-[6%] lg:bottom-[16%]",
    originX: -270,
    originY: 175,
    rotateStart: 8,
  },
  {
    id: "watch",
    label: "Đồng hồ Wear OS",
    icon: Watch,
    posClass: "right-[3%] bottom-[13%] sm:right-[4%] sm:bottom-[15%] lg:right-[6%] lg:bottom-[16%]",
    originX: 270,
    originY: 175,
    rotateStart: -9,
  },
  {
    id: "schedule",
    label: "Lịch tập tuần",
    icon: CalendarCheck2,
    posClass: "left-1/2 bottom-[5%] -translate-x-1/2 sm:bottom-[6%]",
    originX: 0,
    originY: 220,
    rotateStart: 5,
  },
];

/* ============================================================================
 * 1. HERO FLOATING CONVERGING ICON CHIP
 * ============================================================================ */
function ConvergingOrbitIcon({
  item,
  progress,
  reduced,
}: {
  item: (typeof FLOATING_ORBIT_ICONS)[number];
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const Icon = item.icon;
  const x = useTransform(progress, [0.1, 0.48], [0, -item.originX * 0.78]);
  const y = useTransform(progress, [0.1, 0.48], [0, -item.originY * 0.78]);
  const scale = useTransform(progress, [0.08, 0.34, 0.5], [1, 1.08, 0.25]);
  const opacity = useTransform(progress, [0, 0.38, 0.5], [1, 0.95, 0]);
  const rotate = useTransform(progress, [0.08, 0.48], [item.rotateStart, 0]);

  return (
    <motion.div
      style={reduced ? undefined : { x, y, scale, opacity, rotate }}
      className={`pointer-events-none absolute z-20 will-change-transform ${item.posClass}`}
    >
      <div
        className="flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-semibold backdrop-blur-xl sm:px-3.5 sm:py-2.5"
        style={{
          backgroundColor: "var(--og-card)",
          borderColor: "var(--og-border-strong)",
          color: "var(--og-fg)",
          boxShadow: "var(--og-card-shadow)",
        }}
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-xl sm:h-8 sm:w-8"
          style={{
            backgroundColor: "var(--og-accent-soft)",
            color: "var(--og-accent-text)",
            border: "1px solid var(--og-border-accent)",
          }}
        >
          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </span>
        <span className="hidden whitespace-nowrap sm:inline">{item.label}</span>
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * 2. AUTO-SCROLLING GPU MARQUEE STRIP INSIDE BENTO CARDS
 * ============================================================================ */
function BentoMarqueeStrip({
  items,
  reverse = false,
}: {
  items: string[];
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <div
      aria-label="Danh sách nhóm cơ và bài tập tự chạy"
      className="og-marquee-mask relative mt-4 w-full overflow-hidden py-1"
    >
      <div
        className={
          reverse
            ? "og-marquee-track-reverse gap-2 pr-2"
            : "og-marquee-track gap-2 pr-2"
        }
      >
        {doubled.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap"
            style={{
              borderColor: "var(--og-border-accent)",
              backgroundColor: "var(--og-accent-soft)",
              color: "var(--og-accent-text)",
            }}
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--og-accent)" }}
            />
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. BENTO SCREENSHOT CARD WITH 3D HOVER TILT + SHARED layoutId EXPAND
 * ============================================================================ */
function BentoParallaxImage({
  card,
  heightClass,
  reduced,
  onExpand,
}: {
  card: BentoFeature;
  heightClass: string;
  reduced: boolean;
  onExpand: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 260, damping: 24 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    rawRy.set(nx * 9);
    rawRx.set(-ny * 8);
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      layoutId={reduced ? undefined : `opengym-bento-shot-${card.id}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileHover={reduced ? undefined : { y: -5, scale: 1.018 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      transition={DESIGNBOOKMARK_SPRING}
      onClick={onExpand}
      aria-label={`Phóng to ảnh chụp màn hình: ${card.title}`}
      style={{
        rotateX: reduced ? 0 : rotateX,
        rotateY: reduced ? 0 : rotateY,
        transformPerspective: 900,
        backgroundColor: "var(--og-card-inner)",
        borderColor: "var(--og-border-strong)",
      }}
      className="group/img relative block w-full cursor-pointer overflow-hidden rounded-2xl border p-2.5 pb-0 text-left will-change-transform focus-visible:outline-2 focus-visible:outline-[#84CC16]"
    >
      <div
        className={`relative w-full overflow-hidden rounded-t-xl bg-[#050606] ${heightClass}`}
      >
        <img
          src={card.image}
          alt={card.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-[1.035]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        />
        <span
          data-opengym-lightbox="true"
          className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md transition-colors group-hover/img:border-[#A3E635]/70 group-hover/img:text-[#A3E635]"
        >
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          <span>Phóng to</span>
        </span>
      </div>
    </motion.button>
  );
}

/* ============================================================================
 * 4. RADIAL BURST SECTION — Badges gather at center, burst into circle on scroll
 * ============================================================================ */
function RadialBurstBadge({
  item,
  progress,
  radiusX,
  radiusY,
  index,
}: {
  item: (typeof RADIAL_BURST_ITEMS)[number];
  progress: MotionValue<number>;
  radiusX: number;
  radiusY: number;
  index: number;
}) {
  const Icon = item.icon;
  const rad = (item.angleDeg * Math.PI) / 180;
  const targetX = Math.cos(rad) * radiusX;
  const targetY = Math.sin(rad) * radiusY;

  const start = 0.08 + (index % 5) * 0.02;
  const end = Math.min(0.68, start + 0.46);

  const x = useTransform(progress, [start, end, 0.96], [0, targetX, targetX * 1.07]);
  const y = useTransform(progress, [start, end, 0.96], [0, targetY, targetY * 1.07]);
  const scale = useTransform(progress, [start, end], [0.38, 1]);
  const opacity = useTransform(progress, [0, start, start + 0.16, 0.92, 1], [0.15, 0.45, 1, 1, 0.72]);
  const rotate = useTransform(progress, [start, end], [index % 2 === 0 ? -18 : 18, 0]);

  return (
    <motion.div
      style={{ x, y, scale, opacity, rotate }}
      className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <div
        className="flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-bold backdrop-blur-xl sm:px-4 sm:py-2.5 sm:text-xs"
        style={{
          backgroundColor: "var(--og-card)",
          borderColor: "var(--og-border-accent)",
          color: "var(--og-fg)",
          boxShadow: "var(--og-card-shadow)",
        }}
      >
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7"
          style={{
            backgroundColor: "var(--og-accent-soft)",
            color: "var(--og-accent-text)",
          }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="whitespace-nowrap">{item.label}</span>
      </div>
    </motion.div>
  );
}

function RadialBurstSection() {
  const { reduced } = useTactileMotion();
  const runwayRef = useRef<HTMLElement>(null);
  const [radii, setRadii] = useState({ rx: 360, ry: 220 });

  useEffect(() => {
    const updateRadii = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 640) {
        setRadii({
          rx: Math.min(vw * 0.35, 134),
          ry: Math.min(vh * 0.31, 224),
        });
      } else if (vw < 1024) {
        setRadii({
          rx: Math.min(vw * 0.38, 300),
          ry: Math.min(vh * 0.31, 220),
        });
      } else {
        setRadii({
          rx: Math.min(vw * 0.36, 430),
          ry: Math.min(vh * 0.33, 250),
        });
      }
    };
    updateRadii();
    window.addEventListener("resize", updateRadii);
    return () => window.removeEventListener("resize", updateRadii);
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.45,
  });

  const centerScale = useTransform(smooth, [0.18, 0.56], [0.82, 1]);
  const centerOpacity = useTransform(smooth, [0.16, 0.5], [0, 1]);
  const centerY = useTransform(smooth, [0.18, 0.56], [22, 0]);
  const ring1Scale = useTransform(smooth, [0.06, 0.6], [0.22, 1]);
  const ring1Opacity = useTransform(smooth, [0.06, 0.45, 0.9], [0, 0.55, 0.25]);
  const ring2Scale = useTransform(smooth, [0.14, 0.68], [0.18, 1.18]);
  const corePulseScale = useTransform(smooth, [0, 0.24, 0.5], [1, 0.6, 0]);
  const corePulseOpacity = useTransform(smooth, [0, 0.22, 0.42], [0.85, 0.4, 0]);

  if (reduced) {
    return (
      <section
        id="radial-burst"
        className="relative border-t py-20"
        style={{
          backgroundColor: "var(--og-bg-soft)",
          borderColor: "var(--og-border)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-widest uppercase"
            style={{
              borderColor: "var(--og-border-accent)",
              backgroundColor: "var(--og-accent-soft)",
              color: "var(--og-accent-text)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>HỆ SINH THÁI TẬP LUYỆN ĐỒNG BỘ</span>
          </span>
          <h2
            className="mt-5 text-balance text-3xl font-bold leading-[1.18] sm:text-5xl"
            style={{ color: "var(--og-fg)" }}
          >
            Mọi chỉ số tập nặng.{" "}
            <span style={{ color: "var(--og-accent-text)" }}>Gọn trong một chạm.</span>
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {RADIAL_BURST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--og-card)",
                    borderColor: "var(--og-border-accent)",
                    color: "var(--og-fg)",
                  }}
                >
                  <Icon
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--og-accent-text)" }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      id="radial-burst"
      aria-label="Hiệu ứng bung tỏa hệ sinh thái tính năng OpenGym"
      className="relative h-[175vh] border-t sm:h-[195vh]"
      style={{
        backgroundColor: "var(--og-bg-soft)",
        borderColor: "var(--og-border)",
      }}
    >
      <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, var(--og-watch-aura) 0%, transparent 70%)",
          }}
        />

        {/* Expanding Concentric Orbital Rings */}
        <motion.div
          aria-hidden="true"
          style={{
            scale: ring1Scale,
            opacity: ring1Opacity,
            borderColor: "var(--og-border-accent)",
          }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed sm:h-[520px] sm:w-[760px]"
        />
        <motion.div
          aria-hidden="true"
          style={{
            scale: ring2Scale,
            opacity: ring1Opacity,
            borderColor: "var(--og-border)",
          }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:h-[620px] sm:w-[920px]"
        />

        {/* Initial Center Core Orb (shrinks as icons burst outward) */}
        <motion.div
          aria-hidden="true"
          style={{ scale: corePulseScale, opacity: corePulseOpacity }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border"
        >
          <span
            className="h-14 w-14 rounded-full blur-md"
            style={{ backgroundColor: "var(--og-accent)" }}
          />
        </motion.div>

        {/* 10 Feature Badges Bursting Radially Outward into Full Ring */}
        {RADIAL_BURST_ITEMS.map((item, idx) => (
          <RadialBurstBadge
            key={item.id}
            item={item}
            progress={smooth}
            radiusX={radii.rx}
            radiusY={radii.ry}
            index={idx}
          />
        ))}

        {/* Center Revealed Headline Inside the Open Ring */}
        <motion.div
          style={{ scale: centerScale, opacity: centerOpacity, y: centerY }}
          className="relative z-30 mx-auto max-w-xl px-6 text-center will-change-transform"
        >
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-widest uppercase"
            style={{
              borderColor: "var(--og-border-accent)",
              backgroundColor: "var(--og-accent-soft)",
              color: "var(--og-accent-text)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>HỆ SINH THÁI OPENGYM × JELYOS</span>
          </span>

          <h2
            className="mt-4 text-balance text-2xl font-bold leading-[1.18] tracking-tight sm:text-4xl lg:text-5xl"
            style={{ color: "var(--og-fg)" }}
          >
            Mọi dữ liệu buổi tập.{" "}
            <span style={{ color: "var(--og-accent-text)" }}>
              Một chạm trên cổ tay.
            </span>
          </h2>

          <p
            className="mx-auto mt-3 max-w-md text-pretty text-xs leading-relaxed sm:text-sm"
            style={{ color: "var(--og-fg-muted)" }}
          >
            Toàn bộ lịch tập, mức tạ, RIR và bộ đếm giờ nghỉ đồng bộ trực tiếp sang Đồng hồ
            Wear OS với 0 độ trễ.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 5. WEAR OS SLIDE-OUT CARDS FROM BEHIND DEVICE + 3-WATCH SHOWCASE
 * ============================================================================ */
function SlideOutFeatureCard({
  card,
  progress,
  reduced,
}: {
  card: (typeof SLIDE_OUT_WEAR_CARDS)[number];
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const Icon = card.icon;
  const fromX = card.side === "left" ? 210 : -210;
  const x = useTransform(progress, card.range, [fromX, 0]);
  const opacity = useTransform(
    progress,
    [card.range[0], card.range[0] + 0.14, card.range[1]],
    [0, 0.9, 1]
  );
  const scale = useTransform(progress, card.range, [0.82, 1]);
  const rotate = useTransform(
    progress,
    card.range,
    [card.side === "left" ? 5 : -5, 0]
  );

  return (
    <motion.div
      style={
        reduced
          ? undefined
          : {
              x,
              opacity,
              scale,
              rotate,
            }
      }
      className="will-change-transform"
    >
      <div
        className="rounded-2xl border p-4 backdrop-blur-xl sm:p-5"
        style={{
          backgroundColor: "var(--og-card)",
          borderColor: "var(--og-border-accent)",
          boxShadow: "var(--og-card-shadow)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--og-accent-soft)",
              color: "var(--og-accent-text)",
              border: "1px solid var(--og-border-accent)",
            }}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span
            className="font-numeric text-[10px] font-bold tracking-widest uppercase"
            style={{ color: "var(--og-accent-text)" }}
          >
            {card.badge}
          </span>
        </div>
        <h3
          className="mt-3 text-base font-bold leading-snug sm:text-lg"
          style={{ color: "var(--og-fg)" }}
        >
          {card.title}
        </h3>
        <p
          className="mt-1.5 text-pretty text-xs leading-relaxed sm:text-sm"
          style={{ color: "var(--og-fg-muted)" }}
        >
          {card.desc}
        </p>
      </div>
    </motion.div>
  );
}

function WearOsWatchSection() {
  const { reduced } = useTactileMotion();
  const slideRunwayRef = useRef<HTMLDivElement>(null);
  const triptychRef = useRef<HTMLDivElement>(null);

  // Beat 4A: Slide-out Cards emerging horizontally from behind the center Wear OS Watch
  const { scrollYProgress: slideProgress } = useScroll({
    target: slideRunwayRef,
    offset: ["start start", "end end"],
  });
  const smoothSlide = useSpring(slideProgress, {
    stiffness: 115,
    damping: 25,
    mass: 0.48,
  });
  const heroWatchScale = useTransform(smoothSlide, [0, 0.55], [0.9, 1.05]);
  const heroWatchRotate = useTransform(smoothSlide, [0, 0.5, 1], [-4, 0, 3]);

  // Beat 4B: 3-Watch Staggered Fan-out Parallax Showcase
  const { scrollYProgress: triptychProgress } = useScroll({
    target: triptychRef,
    offset: ["start end", "end start"],
  });
  const smoothTriptych = useSpring(triptychProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.55,
  });

  const leftX = useTransform(smoothTriptych, [0.05, 0.45], [38, 0]);
  const rightX = useTransform(smoothTriptych, [0.05, 0.45], [-38, 0]);
  const leftY = useTransform(smoothTriptych, [0, 1], [28, -22]);
  const rightY = useTransform(smoothTriptych, [0, 1], [34, -18]);
  const leftRotZ = useTransform(smoothTriptych, [0.05, 0.5, 1], [-5, -1.8, 0]);
  const rightRotZ = useTransform(smoothTriptych, [0.05, 0.5, 1], [5, 1.8, 0]);
  const leftRotY = useTransform(smoothTriptych, [0.05, 0.5, 1], [14, 8, 2]);
  const rightRotY = useTransform(smoothTriptych, [0.05, 0.5, 1], [-14, -8, -2]);

  const leftCards = SLIDE_OUT_WEAR_CARDS.filter((c) => c.side === "left");
  const rightCards = SLIDE_OUT_WEAR_CARDS.filter((c) => c.side === "right");

  return (
    <section
      id="wear-os-sync"
      className="relative border-t"
      style={{
        backgroundColor: "var(--og-bg)",
        borderColor: "var(--og-border)",
      }}
    >
      {/* PART A: STICKY SLIDE-OUT FEATURE CARDS FROM BEHIND CENTER WEAR OS WATCH */}
      <div
        ref={slideRunwayRef}
        className={reduced ? "py-20" : "relative h-[165vh] sm:h-[185vh]"}
      >
        <div
          className={
            reduced
              ? "mx-auto max-w-7xl px-4 sm:px-6 lg:pl-24 lg:pr-8 2xl:px-8"
              : "sticky top-0 flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden py-16"
          }
        >
          {/* Ambient Glow behind center device */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, var(--og-watch-aura) 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:pl-24 lg:pr-8 2xl:px-8">
            {/* Heading */}
            <div className="mx-auto max-w-3xl text-center">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-widest uppercase"
                style={{
                  borderColor: "var(--og-border-accent)",
                  backgroundColor: "var(--og-accent-soft)",
                  color: "var(--og-accent-text)",
                }}
              >
                <Watch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ĐỒNG BỘ ĐỒNG HỒ WEAR OS</span>
              </span>

              <h2
                className="mt-4 text-balance text-3xl font-bold leading-[1.18] tracking-tight sm:text-5xl"
                style={{ color: "var(--og-fg)" }}
              >
                Tập trọn buổi không cần{" "}
                <span style={{ color: "var(--og-accent-text)" }}>cầm điện thoại</span>
              </h2>
            </div>

            {/* Desktop & Tablet 3-Column Slide-Out Stage: Left Cards <- Center Watch -> Right Cards */}
            <div className="mt-10 hidden items-center gap-6 md:grid md:grid-cols-12 lg:mt-12 lg:gap-8">
              {/* Left 2 Cards sliding out leftward from behind center watch */}
              <div className="relative z-10 space-y-5 md:col-span-4">
                {leftCards.map((card) => (
                  <SlideOutFeatureCard
                    key={card.id}
                    card={card}
                    progress={smoothSlide}
                    reduced={reduced}
                  />
                ))}
              </div>

              {/* Center Hero Wear OS Watch (z-20 on top so cards visibly emerge from behind!) */}
              <motion.div
                style={
                  reduced
                    ? undefined
                    : { scale: heroWatchScale, rotate: heroWatchRotate }
                }
                className="relative z-20 flex justify-center md:col-span-4 will-change-transform"
              >
                <WearOsWatchMockup
                  src="/images/opengym/watch-set.png"
                  alt="Đồng hồ Wear OS đang ghi set 140kg × 10 trong OpenGym"
                  finish="graphite"
                  size="lg"
                  showStrap
                  interactive
                />
              </motion.div>

              {/* Right 2 Cards sliding out rightward from behind center watch */}
              <div className="relative z-10 space-y-5 md:col-span-4">
                {rightCards.map((card) => (
                  <SlideOutFeatureCard
                    key={card.id}
                    card={card}
                    progress={smoothSlide}
                    reduced={reduced}
                  />
                ))}
              </div>
            </div>

            {/* Mobile Compact Slide-Out Stage (Watch on top + 2x2 cards sliding cleanly) */}
            <div className="mt-8 flex flex-col items-center gap-5 md:hidden">
              <motion.div
                style={reduced ? undefined : { scale: heroWatchScale }}
                className="relative z-20 will-change-transform"
              >
                <WearOsWatchMockup
                  src="/images/opengym/watch-set.png"
                  alt="Đồng hồ Wear OS đang ghi set 140kg × 10 trong OpenGym"
                  finish="graphite"
                  size="sm"
                  showStrap
                  interactive
                />
              </motion.div>

              <div className="grid w-full grid-cols-2 gap-3">
                {SLIDE_OUT_WEAR_CARDS.map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={`mob-${card.id}`}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: i % 2 === 0 ? 28 : -28, y: -12 }
                      }
                      whileInView={{ opacity: 1, x: 0, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ ...DESIGNBOOKMARK_SPRING, delay: i * 0.06 }}
                      className="rounded-2xl border p-3.5"
                      style={{
                        backgroundColor: "var(--og-card)",
                        borderColor: "var(--og-border-accent)",
                        boxShadow: "var(--og-card-shadow)",
                      }}
                    >
                      <span
                        className="font-numeric inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase"
                        style={{ color: "var(--og-accent-text)" }}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {card.badge}
                      </span>
                      <p
                        className="mt-1.5 text-xs font-bold leading-snug"
                        style={{ color: "var(--og-fg)" }}
                      >
                        {card.title}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PART B: 2 COMPLEMENTARY MINIMALIST WEAR OS WATCHES + WEAR OS SETUP DOCS LINK */}
      <div
        ref={triptychRef}
        className="relative overflow-hidden border-t py-20 sm:py-28"
        style={{ borderColor: "var(--og-border)" }}
      >
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:pl-20 lg:pr-8 2xl:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p
              className="font-numeric text-xs font-bold tracking-widest uppercase"
              style={{ color: "var(--og-accent-text)" }}
            >
              MÀN HÌNH BỔ TRỢ TRÊN CỔ TAY
            </p>
            <h3
              className="mt-2 text-balance text-2xl font-bold leading-[1.2] sm:text-4xl"
              style={{ color: "var(--og-fg)" }}
            >
              Danh sách bài tập &amp; Đếm giờ nghỉ tự động
            </h3>
          </div>

          <div className="mt-14 grid grid-cols-1 items-start gap-12 md:mt-16 md:grid-cols-2 md:gap-10">
            {WATCH_SHOWCASE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isLeft = idx === 0;
              const yMotion = isLeft ? leftY : rightY;
              const xMotion = isLeft ? leftX : rightX;
              const rotZ = isLeft ? leftRotZ : rightRotZ;
              const rotY = isLeft ? leftRotY : rightRotY;

              return (
                <motion.article
                  key={item.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{ ...DESIGNBOOKMARK_SPRING, delay: idx * 0.08 }}
                  style={
                    reduced
                      ? undefined
                      : {
                          y: yMotion,
                          x: xMotion,
                          rotateZ: rotZ,
                          rotateY: rotY,
                          transformPerspective: 1100,
                        }
                  }
                  className="group flex flex-col items-center text-center will-change-transform"
                >
                  <div className="relative flex w-full justify-center py-2">
                    <WearOsWatchMockup
                      src={item.src}
                      alt={item.alt}
                      finish={item.finish}
                      size="md"
                      showStrap
                      interactive
                    />
                  </div>

                  <div
                    className="mt-5 w-full max-w-sm rounded-2xl border p-5 text-left transition-all duration-300"
                    style={{
                      backgroundColor: "var(--og-card)",
                      borderColor: "var(--og-border)",
                      boxShadow: "var(--og-card-shadow)",
                    }}
                  >
                    <span
                      className="font-numeric inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase"
                      style={{ color: "var(--og-accent-text)" }}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.step} · {item.badge}
                    </span>
                    <h4
                      className="mt-2.5 text-lg font-semibold leading-snug"
                      style={{ color: "var(--og-fg)" }}
                    >
                      {item.title}
                    </h4>
                    <p
                      className="mt-2 text-pretty text-xs leading-relaxed sm:text-sm"
                      style={{ color: "var(--og-fg-muted)" }}
                    >
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Official Wear OS Setup Guide Link */}
          <div className="mt-12 flex justify-center">
            <MagneticWrapper strength={0.16}>
              <a
                href={OPENGYM_LINKS.wearOsDocs}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border px-5 text-xs font-semibold transition-colors duration-200 sm:text-sm"
                style={{
                  borderColor: "var(--og-border-accent)",
                  backgroundColor: "var(--og-accent-soft)",
                  color: "var(--og-accent-text)",
                }}
              >
                <Watch className="h-4 w-4" aria-hidden="true" />
                <span>Xem hướng dẫn cài đặt OpenGym cho Đồng hồ Wear OS</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </MagneticWrapper>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 6. FOOTER CTA WITH THICK SVG PATH-DRAW NEON RIBBON (useScroll pathLength)
 * ============================================================================ */
function OpenSourceCtaSection() {
  const { reduced } = useTactileMotion();
  const ctaRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ctaRef,
    offset: ["start 0.92", "center 0.45"],
  });
  const smoothPath = useSpring(scrollYProgress, {
    stiffness: 88,
    damping: 24,
    mass: 0.5,
  });

  const pathLength = useTransform(smoothPath, [0, 1], [0.03, 1]);
  const ribbonOpacity = useTransform(smoothPath, [0, 0.18, 1], [0.25, 1, 1]);

  const ribbonPath =
    "M -80 330 C 160 70, 390 400, 680 185 C 940 -10, 1180 350, 1520 110";

  return (
    <section
      ref={ctaRef}
      id="download-opengym"
      className="relative overflow-hidden border-t py-28 sm:py-36"
      style={{
        backgroundColor: "var(--og-bg-soft)",
        borderColor: "var(--og-border)",
      }}
    >
      {/* Thick Rounded Neon Green Ribbon Self-Drawing on Scroll (SVG pathLength) */}
      <svg
        viewBox="0 0 1440 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[340px] w-full -translate-y-1/2 sm:h-[430px]"
      >
        <defs>
          <linearGradient id="opengym-thick-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#84CC16" />
            <stop offset="45%" stopColor="#A3E635" />
            <stop offset="75%" stopColor="#B4F72E" />
            <stop offset="100%" stopColor="#84CC16" />
          </linearGradient>
          <filter id="opengym-thick-glow" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="20" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft Wide Outer Aura Path */}
        <motion.path
          d={ribbonPath}
          stroke="#A3E635"
          strokeWidth="82"
          strokeOpacity="0.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#opengym-thick-glow)"
          style={reduced ? undefined : { pathLength, opacity: ribbonOpacity }}
        />

        {/* Main Thick Rounded Neon Silk Ribbon */}
        <motion.path
          d={ribbonPath}
          stroke="url(#opengym-thick-ribbon)"
          strokeWidth="44"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={
            reduced
              ? { opacity: "var(--og-curve-opacity)" }
              : { pathLength, opacity: ribbonOpacity }
          }
        />

        {/* Crisp Specular Center Thread inside Ribbon */}
        <motion.path
          d={ribbonPath}
          stroke="#ECFCCB"
          strokeWidth="5"
          strokeOpacity="0.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={reduced ? undefined : { pathLength, opacity: ribbonOpacity }}
        />
      </svg>

      {/* Light/Dark Adaptive Elevated CTA Card */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:pl-20 lg:pr-8 2xl:px-8">
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={DESIGNBOOKMARK_SPRING}
          className="relative overflow-hidden rounded-[2rem] border p-7 text-center backdrop-blur-xl sm:p-12"
          style={{
            backgroundColor: "var(--og-card)",
            borderColor: "var(--og-border-accent)",
            boxShadow: "var(--og-card-shadow)",
          }}
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold"
            style={{
              borderColor: "var(--og-border-accent)",
              backgroundColor: "var(--og-accent-soft)",
              color: "var(--og-accent-text)",
            }}
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>MINH BẠCH MÃ NGUỒN MỞ · OPEN-SOURCE</span>
          </div>

          <h2
            className="mx-auto mt-5 max-w-2xl text-balance text-2xl font-bold leading-[1.2] sm:text-4xl"
            style={{ color: "var(--og-fg)" }}
          >
            Sẵn sàng nâng cấp chất lượng từng buổi tập cùng{" "}
            <span style={{ color: "var(--og-accent-text)" }}>OpenGym</span>
          </h2>

          <p
            className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--og-fg-secondary)" }}
          >
            OpenGym là dự án mã nguồn mở độc lập trên GitHub — được{" "}
            <strong className="font-semibold" style={{ color: "var(--og-fg)" }}>
              Coach Nguyễn Trung Hậu
            </strong>{" "}
            kiểm chứng và khuyên dùng cho học viên Jelyos.
          </p>

          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium"
            style={{ color: "var(--og-fg-muted)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Flame
                className="h-3.5 w-3.5"
                style={{ color: "var(--og-accent-text)" }}
                aria-hidden="true"
              />
              Miễn phí 100% trọn đời
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp
                className="h-3.5 w-3.5"
                style={{ color: "var(--og-accent-text)" }}
                aria-hidden="true"
              />
              Android + Đồng hồ Wear OS
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="h-3.5 w-3.5"
                style={{ color: "var(--og-accent-text)" }}
                aria-hidden="true"
              />
              Không thu thập dữ liệu cá nhân
            </span>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <MagneticWrapper strength={0.26}>
              <a
                href={OPENGYM_LINKS.downloadApk}
                target="_blank"
                rel="noopener noreferrer"
                data-opengym-neon-btn="true"
                className="og-shimmer-sweep inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#A3E635] px-7 text-sm font-bold text-[#0A0A0A] shadow-[0_0_28px_rgba(163,230,53,0.42)] transition-colors duration-200 hover:bg-[#B4F72E] sm:w-auto"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Tải APK OpenGym (Releases)</span>
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.18}>
              <a
                href={OPENGYM_LINKS.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors duration-200 sm:w-auto"
                style={{
                  borderColor: "var(--og-border-strong)",
                  backgroundColor: "var(--og-pill-bg)",
                  color: "var(--og-fg)",
                }}
              >
                <GitHubIcon className="h-4 w-4" />
                <span>Xem mã nguồn trên GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticWrapper>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
            <a
              href={OPENGYM_LINKS.wearOsDocs}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 underline underline-offset-4 transition-opacity hover:opacity-80"
              style={{ color: "var(--og-accent-text)" }}
            >
              <Watch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hướng dẫn cài Đồng hồ Wear OS</span>
            </a>
            <Link
              href="/#coaching"
              className="inline-flex items-center gap-1 underline underline-offset-4 transition-opacity hover:opacity-80"
              style={{ color: "var(--og-fg-muted)" }}
            >
              <span>Kết hợp giáo án Coaching 1-1</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 7. MAIN /app CLIENT SHOWCASE COMPONENT
 * ============================================================================ */
export function OpenGymShowcaseClient() {
  const { reduced } = useTactileMotion();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const heroRunwayRef = useRef<HTMLDivElement>(null);
  const bentoSectionRef = useRef<HTMLElement>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    id: string;
    src: string;
    title: string;
    alt: string;
  } | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRunwayRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 28,
    mass: 0.45,
  });

  // Gentle counter-parallax inside Bento Grid as user scrolls through it
  const { scrollYProgress: bentoScroll } = useScroll({
    target: bentoSectionRef,
    offset: ["start end", "end start"],
  });
  const bentoFloatEven = useTransform(bentoScroll, [0, 1], [16, -16]);
  const bentoFloatOdd = useTransform(bentoScroll, [0, 1], [-12, 16]);

  // Hero -> Neon Stage GPU transforms
  const heroOpacity = useTransform(smoothProgress, [0, 0.24, 0.36], [1, 0.9, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.36], [0, -56]);
  const heroScale = useTransform(smoothProgress, [0, 0.36], [1, 0.95]);
  const neonBgOpacity = useTransform(smoothProgress, [0.16, 0.44], [0, 1]);
  const stageOpacity = useTransform(smoothProgress, [0.3, 0.52], [0, 1]);
  const phoneY = useTransform(smoothProgress, [0.28, 0.6], [115, 0]);
  const phoneScale = useTransform(smoothProgress, [0.28, 0.6], [0.88, 1]);
  const watchY = useTransform(smoothProgress, [0.34, 0.64], [150, 0]);
  const watchX = useTransform(smoothProgress, [0.34, 0.64], [28, 0]);
  const watchRotate = useTransform(smoothProgress, [0.34, 0.64], [12, 3]);
  const watchScale = useTransform(smoothProgress, [0.34, 0.64], [0.82, 1]);
  const watermarkX = useTransform(smoothProgress, [0.28, 1], [-24, 24]);

  useEffect(() => {
    if (!lightboxImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxImage]);

  return (
    <div
      className="opengym-page relative w-full"
      style={{ backgroundColor: "var(--og-bg)", color: "var(--og-fg)" }}
    >
      {/* =====================================================================
          BEAT 1: HERO + SCROLL-DRIVEN ICON CONVERGENCE -> NEON STAGE
          ===================================================================== */}
      {reduced ? (
        <section
          className="relative pb-16 pt-14 sm:pt-20"
          style={{ backgroundColor: "var(--og-bg-soft)" }}
        >
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold"
              style={{
                borderColor: "var(--og-border-accent)",
                backgroundColor: "var(--og-accent-soft)",
                color: "var(--og-accent-text)",
              }}
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>100% Open-Source trên GitHub · Miễn phí</span>
            </span>

            <h1
              className="mx-auto mt-6 max-w-[700px] text-balance text-3xl font-bold leading-[1.18] tracking-tight sm:text-5xl"
              style={{ color: "var(--og-fg)" }}
            >
              OpenGym — Ứng dụng ghi chép &amp; tối ưu buổi tập khuyên dùng bởi Jelyos Coaching
            </h1>

            <p
              className="mx-auto mt-5 max-w-[640px] text-pretty text-base leading-relaxed"
              style={{ color: "var(--og-fg-muted)" }}
            >
              Theo dõi chính xác từng hiệp tập, bản đồ nhiệt nhóm cơ, cường độ 0–2 RIR và đồng bộ
              trực tiếp lên Đồng hồ Wear OS — hoàn toàn miễn phí và không quảng cáo.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={OPENGYM_LINKS.downloadApk}
                target="_blank"
                rel="noopener noreferrer"
                data-opengym-neon-btn="true"
                className="og-shimmer-sweep inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#A3E635] px-6 text-sm font-bold text-[#0A0A0A] shadow-[0_0_24px_rgba(163,230,53,0.35)] transition-colors hover:bg-[#B4F72E]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Tải OpenGym APK</span>
              </a>
              <a
                href={OPENGYM_LINKS.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors"
                style={{
                  borderColor: "var(--og-border-strong)",
                  backgroundColor: "var(--og-pill-bg)",
                  color: "var(--og-fg)",
                }}
              >
                <GitHubIcon className="h-4 w-4" />
                <span>Xem mã nguồn GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            data-opengym-surface="neon"
            className="mx-4 mt-14 rounded-3xl bg-[#A3E635] px-4 py-12 sm:mx-8 sm:py-16"
          >
            <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-8 sm:flex-row sm:items-end">
              <PhoneMockup
                src="/images/opengym/home.jpg"
                alt="Màn hình trang chủ ứng dụng OpenGym trên điện thoại"
                className="w-[235px] sm:w-[270px]"
                priority
              />
              <WearOsWatchMockup
                src="/images/opengym/watch-set.png"
                alt="Màn hình ghi tạ 140kg OpenGym trên Đồng hồ Wear OS"
                size="sm"
                finish="graphite"
                priority
              />
            </div>
          </div>
        </section>
      ) : (
        <section
          ref={heroRunwayRef}
          aria-label="Giới thiệu ứng dụng OpenGym"
          className="relative h-[215vh] sm:h-[235vh]"
          style={{ backgroundColor: "var(--og-bg-soft)" }}
        >
          <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden">
            <div
              aria-hidden="true"
              className="jelyos-dot-matrix pointer-events-none absolute inset-0 opacity-35"
            />

            <motion.div
              aria-hidden="true"
              data-opengym-surface="neon"
              style={{ opacity: neonBgOpacity }}
              className="pointer-events-none absolute inset-0 z-10 bg-[#A3E635] will-change-[opacity]"
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(10, 10, 10, 0.55) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              <motion.div
                style={{ x: watermarkX }}
                className="flex h-full w-full items-center justify-center overflow-hidden select-none"
              >
                <span className="font-numeric whitespace-nowrap text-[18vw] font-bold tracking-tighter text-[#0A0A0A]/[0.08] uppercase">
                  OPENGYM · JELYOS
                </span>
              </motion.div>
            </motion.div>

            {FLOATING_ORBIT_ICONS.map((item) => (
              <ConvergingOrbitIcon
                key={item.id}
                item={item}
                progress={smoothProgress}
                reduced={reduced}
              />
            ))}

            {/* PHASE A: HERO COPY */}
            <motion.div
              style={{ opacity: heroOpacity, y: heroY, scale: heroScale }}
              className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-4 text-center will-change-transform sm:px-6"
            >
              <span
                className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-wide sm:text-xs"
                style={{
                  borderColor: "var(--og-border-accent)",
                  backgroundColor: "var(--og-accent-soft)",
                  color: "var(--og-accent-text)",
                }}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#84CC16]"
                  style={{ boxShadow: "0 0 8px #A3E635" }}
                />
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>100% Open-Source trên GitHub · Miễn phí</span>
              </span>

              <h1
                className="mx-auto mt-5 max-w-[740px] text-balance text-3xl font-bold leading-[1.18] tracking-tight sm:mt-6 sm:text-5xl lg:text-[54px]"
                style={{ color: "var(--og-fg)" }}
              >
                <WordRoll
                  text="OpenGym — Ứng dụng ghi chép & tối ưu buổi tập khuyên dùng bởi Jelyos Coaching"
                  trigger="mount"
                  stagger={0.032}
                />
              </h1>

              <p
                className="mx-auto mt-4 max-w-[620px] text-pretty text-sm leading-relaxed sm:mt-5 sm:text-base"
                style={{ color: "var(--og-fg-muted)" }}
              >
                Ghi chép lịch tập siêu tốc, chấm cường độ 0–2 RIR, xem bản đồ nhiệt nhóm cơ mỗi
                tuần và đồng bộ trực tiếp sang Đồng hồ Wear OS — mã nguồn mở hoàn toàn minh bạch.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
                <MagneticWrapper strength={0.22}>
                  <a
                    href={OPENGYM_LINKS.downloadApk}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-opengym-neon-btn="true"
                    className="og-shimmer-sweep inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#A3E635] px-6 text-sm font-bold text-[#0A0A0A] shadow-[0_0_26px_rgba(163,230,53,0.42)] transition-colors duration-200 hover:bg-[#B4F72E]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Tải OpenGym APK</span>
                  </a>
                </MagneticWrapper>

                <MagneticWrapper strength={0.16}>
                  <a
                    href={OPENGYM_LINKS.githubRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border px-5 text-sm font-semibold backdrop-blur-md transition-colors duration-200"
                    style={{
                      borderColor: "var(--og-border-strong)",
                      backgroundColor: "var(--og-pill-bg)",
                      color: "var(--og-fg)",
                    }}
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>Xem GitHub</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </MagneticWrapper>
              </div>

              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="mt-10 hidden items-center gap-2 text-xs font-medium tracking-wide sm:inline-flex"
                style={{ color: "var(--og-fg-muted)" }}
              >
                <span>Cuộn xuống để gom tính năng vào Điện thoại &amp; Đồng hồ Wear OS</span>
                <ArrowDown
                  className="h-3.5 w-3.5"
                  style={{ color: "var(--og-accent-text)" }}
                  aria-hidden="true"
                />
              </motion.div>
            </motion.div>

            {/* PHASE B: DYNAMIC ISLAND PHONE + MINIMALIST WEAR OS WATCH */}
            <motion.div
              data-opengym-surface="neon"
              style={{ opacity: stageOpacity }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4 pt-14 pb-8 sm:pt-16"
            >
              <div className="mb-4 flex items-center gap-2 rounded-full border border-[#0A0A0A]/20 bg-[#0A0A0A]/92 px-4 py-1.5 text-[11px] font-bold tracking-wider text-[#A3E635] uppercase shadow-lg sm:mb-6">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Trọn bộ trên Điện thoại &amp; Đồng hồ Wear OS</span>
              </div>

              <div className="relative flex -translate-x-5 items-center justify-center sm:translate-x-0">
                <motion.div
                  style={{ y: phoneY, scale: phoneScale }}
                  className="pointer-events-auto relative z-20 will-change-transform"
                >
                  <PhoneMockup
                    src="/images/opengym/home.jpg"
                    alt="Màn hình trang chủ ứng dụng OpenGym hiển thị lịch tuần và thử thách"
                    className="w-[205px] sm:w-[255px] md:w-[272px] lg:w-[286px]"
                    priority
                  />
                </motion.div>

                <motion.div
                  style={{
                    y: watchY,
                    x: watchX,
                    rotate: watchRotate,
                    scale: watchScale,
                  }}
                  className="pointer-events-auto absolute -right-14 bottom-2 z-30 will-change-transform sm:-right-28 sm:bottom-4 md:-right-36 lg:-right-44"
                >
                  <WearOsWatchMockup
                    src="/images/opengym/watch-set.png"
                    alt="OpenGym đang ghi set 140kg trên Đồng hồ Wear OS"
                    finish="graphite"
                    size="sm"
                    showStrap
                    interactive
                    priority
                  />
                </motion.div>

                <motion.div
                  style={{ y: watchY }}
                  className="absolute -left-64 top-1/3 z-30 hidden w-[224px] rounded-2xl border border-[#0A0A0A]/15 bg-[#0A0A0A]/92 p-4 text-left shadow-2xl backdrop-blur-xl lg:-left-72 lg:block"
                >
                  <p className="text-[10px] font-bold tracking-widest text-[#A3E635] uppercase">
                    JELYOS STANDARD
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">
                    Không quảng cáo · Không Paywall
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 text-xs text-[#D1D5DB]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                    <span>Dữ liệu lưu offline 100%</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* =====================================================================
          BEAT 2: READ-ALONG QUOTE + BENTO GRID WITH AUTO-MARQUEE & ODOMETER
          ===================================================================== */}
      <section
        ref={bentoSectionRef}
        id="bento-features"
        className="relative z-20 border-t py-20 sm:py-28"
        style={{
          backgroundColor: "var(--og-bg)",
          borderColor: "var(--og-border)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-24 lg:pr-8 2xl:px-8">
          {/* Read-Along Word Reveal Quote */}
          <div
            className="mx-auto mb-16 max-w-4xl border-b pb-14 text-center sm:mb-20 sm:pb-16"
            style={{ borderColor: "var(--og-border)" }}
          >
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-widest uppercase"
              style={{
                borderColor: "var(--og-border-accent)",
                backgroundColor: "var(--og-accent-soft)",
                color: "var(--og-accent-text)",
              }}
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>TỐI ƯU HÓA TỪNG SET TẬP</span>
            </span>
            <ReadAlongParagraph
              text="Không có tăng cơ bền vững nào đến từ cảm tính. OpenGym biến từng hiệp tạ, mức RIR và tổng khối lượng tập hàng tuần thành dữ liệu trực quan — hoàn toàn miễn phí cho mọi học viên Jelyos."
              className="mt-6 justify-center text-2xl font-semibold leading-[1.35] text-[var(--og-fg)] sm:text-4xl"
            />
          </div>

          {/* Section Title */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={DESIGNBOOKMARK_SPRING}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p
                className="font-numeric text-xs font-bold tracking-widest uppercase"
                style={{ color: "var(--og-accent-text)" }}
              >
                BENTO FEATURE ARCHITECTURE
              </p>
              <h2
                className="mt-2 text-balance text-3xl font-bold leading-[1.18] sm:text-5xl"
                style={{ color: "var(--og-fg)" }}
              >
                Tại sao học viên Jelyos dùng OpenGym?
              </h2>
            </div>
            <p
              className="max-w-md text-pretty text-sm leading-relaxed"
              style={{ color: "var(--og-fg-muted)" }}
            >
              5 tính năng cốt lõi đáp ứng chính xác triết lý huấn luyện Natural Bodybuilding dựa
              trên bằng chứng khoa học của Coach Nguyễn Trung Hậu.
            </p>
          </motion.div>

          {/* 5-Card Bento Grid */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 lg:grid-cols-12">
            {BENTO_FEATURES.map((card, index) => {
              const isHeroWide = index === 0;
              const scrollYParallax = index % 2 === 0 ? bentoFloatEven : bentoFloatOdd;

              return (
                <motion.article
                  key={card.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={
                    reduced
                      ? { duration: 0.18 }
                      : { ...DESIGNBOOKMARK_SPRING, delay: Math.min(index * 0.07, 0.28) }
                  }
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
                  style={{
                    y: reduced ? 0 : scrollYParallax,
                    backgroundColor: "var(--og-card)",
                    borderColor: "var(--og-border)",
                    boxShadow: "var(--og-card-shadow)",
                  }}
                  className={`group relative overflow-hidden rounded-3xl border p-6 transition-colors duration-300 will-change-transform sm:p-7 ${card.colSpan}`}
                >
                  {!reduced && (
                    <>
                      <span
                        aria-hidden="true"
                        className="og-spotlight-border pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
                      />
                      <span
                        aria-hidden="true"
                        className="og-card-spotlight-fill pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
                      />
                    </>
                  )}

                  <div
                    className={`relative z-10 flex h-full flex-col justify-between gap-6 ${
                      isHeroWide ? "md:grid md:grid-cols-12 md:items-center md:gap-7" : ""
                    }`}
                  >
                    <div className={isHeroWide ? "md:col-span-6" : ""}>
                      <span
                        className="font-numeric inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase"
                        style={{ color: "var(--og-accent-text)" }}
                      >
                        {card.eyebrow}
                      </span>

                      <h3
                        className="mt-2.5 text-xl font-bold leading-snug sm:text-2xl"
                        style={{ color: "var(--og-fg)" }}
                      >
                        {card.title}
                      </h3>

                      {/* Mechanical Odometer Metric Pill */}
                      <div
                        className="mt-3.5 inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 rounded-2xl border px-3.5 py-2"
                        style={{
                          borderColor: "var(--og-border-accent)",
                          backgroundColor: "var(--og-accent-soft)",
                        }}
                      >
                        <OdometerCounter
                          value={card.stat.value}
                          format={card.stat.format ?? "plain"}
                          decimals={card.stat.decimals ?? 0}
                          prefix={card.stat.prefix ?? ""}
                          suffix={card.stat.suffix ?? ""}
                          className="text-xl font-extrabold sm:text-2xl"
                        />
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: "var(--og-accent-text)" }}
                        >
                          {card.stat.label}
                        </span>
                      </div>

                      <p
                        className="mt-3 text-pretty text-sm leading-relaxed"
                        style={{ color: "var(--og-fg-muted)" }}
                      >
                        {card.description}
                      </p>

                      {/* Smooth Auto-Scrolling Marquee Inside Muscle Heatmap & Exercise Library Cards */}
                      {card.marqueeItems && (
                        <BentoMarqueeStrip
                          items={card.marqueeItems}
                          reverse={card.marqueeReverse}
                        />
                      )}

                      {/* RIR Scale Mini Bar for Effort Tracking Card */}
                      {card.id === "effort" && (
                        <div
                          className="mt-4 rounded-2xl border p-3"
                          style={{
                            borderColor: "var(--og-border)",
                            backgroundColor: "var(--og-card-inner)",
                          }}
                        >
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span style={{ color: "var(--og-fg-muted)" }}>
                              Mức gắng sức RIR
                            </span>
                            <span style={{ color: "var(--og-accent-text)" }}>
                              Jelyos Target: 0-2 RIR
                            </span>
                          </div>
                          <div className="mt-2 grid grid-cols-5 gap-1.5">
                            {["0", "1", "2", "3", "4+"].map((lvl, idx) => (
                              <span
                                key={lvl}
                                data-opengym-neon-btn={idx <= 2 ? "true" : undefined}
                                className="font-numeric rounded-lg py-1 text-center text-xs font-bold"
                                style={
                                  idx <= 2
                                    ? {
                                        backgroundColor: "#A3E635",
                                        color: "#0A0A0A",
                                      }
                                    : {
                                        backgroundColor: "var(--og-pill-bg)",
                                        color: "var(--og-fg-muted)",
                                      }
                                }
                              >
                                {lvl}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Highlight Pills */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {card.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium"
                            style={{
                              borderColor: "var(--og-border)",
                              backgroundColor: "var(--og-pill-bg)",
                              color: "var(--og-fg-secondary)",
                            }}
                          >
                            <CheckCircle2
                              className="h-3 w-3 shrink-0"
                              style={{ color: "var(--og-accent-text)" }}
                              aria-hidden="true"
                            />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`relative ${isHeroWide ? "md:col-span-6" : "mt-auto"}`}
                    >
                      <BentoParallaxImage
                        card={card}
                        reduced={reduced}
                        heightClass={
                          isHeroWide
                            ? "h-[300px] sm:h-[360px]"
                            : index === 1
                            ? "h-[245px] sm:h-[275px]"
                            : "h-[240px] sm:h-[265px]"
                        }
                        onExpand={() =>
                          setLightboxImage({
                            id: card.id,
                            src: card.image,
                            title: card.title,
                            alt: card.imageAlt,
                          })
                        }
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BEAT 3: RADIAL BURST SECTION — Badges gather & burst into circle
          ===================================================================== */}
      <RadialBurstSection />

      {/* =====================================================================
          BEAT 4: WEAR OS SLIDE-OUT CARDS FROM BEHIND WATCH + 3-WATCH SHOWCASE
          ===================================================================== */}
      <WearOsWatchSection />

      {/* =====================================================================
          BEAT 5: OPEN-SOURCE CTA WITH THICK SVG PATH-DRAW NEON RIBBON
          ===================================================================== */}
      <OpenSourceCtaSection />

      {/* =====================================================================
          PORTAL SCREENSHOT EXPAND LIGHTBOX (Shared layoutId, z-[9999])
          ===================================================================== */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {lightboxImage && (
              <motion.div
                key="opengym-screenshot-lightbox"
                data-opengym-lightbox="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightboxImage(null)}
                role="dialog"
                aria-modal="true"
                aria-label={lightboxImage.title}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/86 p-4 backdrop-blur-lg"
              >
                <motion.div
                  layoutId={
                    reduced ? undefined : `opengym-bento-shot-${lightboxImage.id}`
                  }
                  transition={SPRING_MORPH}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex max-h-[92dvh] flex-col items-center gap-3"
                >
                  <div className="flex w-full items-center justify-between gap-4 px-1">
                    <p className="text-sm font-semibold text-white">
                      {lightboxImage.title}
                    </p>
                    <motion.button
                      type="button"
                      whileTap={reduced ? undefined : { scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setLightboxImage(null)}
                      aria-label="Đóng ảnh xem trước"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                  <div className="overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl">
                    <img
                      src={lightboxImage.src}
                      alt={lightboxImage.alt}
                      className="max-h-[80dvh] w-auto object-contain"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
