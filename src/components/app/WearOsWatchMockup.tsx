"use client";

import React, { useId, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useTactileMotion } from "@/components/motion";

export interface WearOsWatchMockupProps {
  /** Path to circular Wear OS screenshot (e.g. /images/opengym/watch-set.png) */
  src: string;
  /** Accessible description for the circular watch screen */
  alt?: string;
  /** Metallic bezel finish */
  finish?: "graphite" | "titanium";
  /** Preset display scale */
  size?: "xs" | "sm" | "md" | "lg";
  /** Show minimalist fade-out sport strap */
  showStrap?: boolean;
  /** Enable springy 3D cursor tilt on hover */
  interactive?: boolean;
  /** Additional wrapper classes */
  className?: string;
  /** Image loading priority */
  priority?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<WearOsWatchMockupProps["size"]>, string> = {
  xs: "w-[136px] sm:w-[154px]",
  sm: "w-[176px] sm:w-[202px]",
  md: "w-[218px] sm:w-[248px]",
  lg: "w-[246px] sm:w-[278px]",
};

/**
 * Minimalist Luxury Wear OS Smart Watch Mockup (CSS + SVG)
 * - Ultra-thin brushed dark metallic bezel with crisp chamfer specular highlight
 * - Deep recessed circular AMOLED glass with inner shadow & subtle sapphire sheen
 * - Single compact precision rotary crown on the right edge (3 o'clock)
 * - Minimalist smooth sport bands that fade seamlessly to transparent at both ends
 * - Soft ambient aura glow behind the chassis + 60fps spring 3D hover tilt
 */
export function WearOsWatchMockup({
  src,
  alt = "Màn hình OpenGym trên đồng hồ Wear OS",
  finish = "graphite",
  size = "md",
  showStrap = true,
  interactive = true,
  className = "",
  priority = false,
}: WearOsWatchMockupProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const { reduced } = useTactileMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth spring 3D cursor tilt (GPU transform only)
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 260, damping: 24, mass: 0.7 });
  const tiltY = useSpring(rawTiltY, { stiffness: 260, damping: 24, mass: 0.7 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || reduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    rawTiltY.set(nx * 14);
    rawTiltX.set(-ny * 12);
  };

  const handleMouseLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const vbWidth = 340;
  const vbHeight = showStrap ? 460 : 340;
  const cx = 170;
  const cy = showStrap ? 230 : 170;

  // Precision circular screen slot synchronized with SVG inner bezel (r = 117)
  const screenRadius = 117;
  const screenLeftPct = ((cx - screenRadius) / vbWidth) * 100;
  const screenTopPct = ((cy - screenRadius) / vbHeight) * 100;
  const screenWidthPct = ((screenRadius * 2) / vbWidth) * 100;
  const screenHeightPct = ((screenRadius * 2) / vbHeight) * 100;

  const isTitanium = finish === "titanium";
  const bezelStops = isTitanium
    ? { hi: "#A1AAB6", mid: "#565E6A", lo: "#22262C", rim: "#D4DCE6" }
    : { hi: "#68707C", mid: "#2C3139", lo: "#111317", rim: "#98A2B0" };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={interactive && !reduced ? { y: -7, scale: 1.025 } : undefined}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      style={{
        aspectRatio: `${vbWidth} / ${vbHeight}`,
        rotateX: interactive && !reduced ? tiltX : 0,
        rotateY: interactive && !reduced ? tiltY : 0,
        transformPerspective: 950,
      }}
      className={`relative mx-auto select-none will-change-transform ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Soft Ambient Glow Aura behind the Watch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[14%] rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(circle, var(--og-watch-aura, rgba(163,230,53,0.22)) 0%, transparent 72%)",
        }}
      />

      {/* Minimalist Hardware SVG (Fade-out Straps, Ultra-Thin Metallic Bezel, Single Compact Crown) */}
      <svg
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative z-10 h-full w-full drop-shadow-[0_22px_34px_rgba(0,0,0,0.42)]"
      >
        <defs>
          {/* Minimalist Fade-Out Top & Bottom Sport Straps */}
          <linearGradient id={`${uid}-band-top`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1F24" stopOpacity="0" />
            <stop offset="32%" stopColor="#1B1F24" stopOpacity="0.65" />
            <stop offset="76%" stopColor="#121519" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#080A0C" stopOpacity="1" />
          </linearGradient>

          <linearGradient id={`${uid}-band-bot`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080A0C" stopOpacity="1" />
            <stop offset="24%" stopColor="#121519" stopOpacity="0.96" />
            <stop offset="68%" stopColor="#1B1F24" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1B1F24" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${uid}-band-contour`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.52" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.09" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.55" />
          </linearGradient>

          {/* Thin Brushed Metallic Bezel Ring */}
          <linearGradient id={`${uid}-bezel-outer`} x1="0.12" y1="0.08" x2="0.88" y2="0.92">
            <stop offset="0%" stopColor={bezelStops.hi} />
            <stop offset="34%" stopColor={bezelStops.mid} />
            <stop offset="68%" stopColor={bezelStops.lo} />
            <stop offset="100%" stopColor={bezelStops.mid} />
          </linearGradient>

          {/* Subtle Light-Catching Bevel Highlight Rim */}
          <linearGradient id={`${uid}-bezel-chamfer`} x1="0.08" y1="0.04" x2="0.82" y2="0.96">
            <stop offset="0%" stopColor={bezelStops.rim} stopOpacity="0.85" />
            <stop offset="26%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="62%" stopColor="#000000" stopOpacity="0.35" />
            <stop offset="100%" stopColor={bezelStops.hi} stopOpacity="0.48" />
          </linearGradient>

          {/* Compact Single Right-Side Rotary Crown */}
          <linearGradient id={`${uid}-crown`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bezelStops.lo} />
            <stop offset="28%" stopColor={bezelStops.hi} />
            <stop offset="56%" stopColor={bezelStops.mid} />
            <stop offset="100%" stopColor="#0A0C0F" />
          </linearGradient>
        </defs>

        {/* Minimalist Smooth Fade-Out Sport Straps */}
        {showStrap && (
          <g>
            {/* Top Strap */}
            <path
              d="M 118 8 L 222 8 L 229 124 L 111 124 Z"
              fill={`url(#${uid}-band-top)`}
            />
            <path
              d="M 118 8 L 222 8 L 229 124 L 111 124 Z"
              fill={`url(#${uid}-band-contour)`}
            />
            {/* Delicate recessed center crease on top strap */}
            <line
              x1="170"
              y1="30"
              x2="170"
              y2="112"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1.2"
            />

            {/* Bottom Strap */}
            <path
              d="M 111 336 L 229 336 L 222 452 L 118 452 Z"
              fill={`url(#${uid}-band-bot)`}
            />
            <path
              d="M 111 336 L 229 336 L 222 452 L 118 452 Z"
              fill={`url(#${uid}-band-contour)`}
            />
            <line
              x1="170"
              y1="348"
              x2="170"
              y2="430"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1.2"
            />

            {/* Subtle Integrated Metallic Lug Seam */}
            <path
              d={`M 108 ${cy - 118} Q 170 ${cy - 134} 232 ${cy - 118} L 228 ${cy - 104} Q 170 ${cy - 116} 112 ${cy - 104} Z`}
              fill={bezelStops.lo}
              opacity="0.92"
            />
            <path
              d={`M 108 ${cy + 118} Q 170 ${cy + 134} 232 ${cy + 118} L 228 ${cy + 104} Q 170 ${cy + 116} 112 ${cy + 104} Z`}
              fill={bezelStops.lo}
              opacity="0.92"
            />
          </g>
        )}

        {/* Single Compact Precision Rotary Crown (3 o'clock) */}
        <g transform={`translate(${cx} ${cy})`}>
          {/* Slim Crown Collar */}
          <rect x="131" y="-12" width="6" height="24" rx="2" fill="#0B0D10" />
          {/* Knurled Minimalist Crown */}
          <rect
            x="135.5"
            y="-14.5"
            width="11.5"
            height="29"
            rx="4"
            fill={`url(#${uid}-crown)`}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.75"
          />
          {[-9, -4.5, 0, 4.5, 9].map((ky) => (
            <line
              key={`crown-line-${ky}`}
              x1="137.5"
              y1={ky}
              x2="144.8"
              y2={ky}
              stroke="rgba(0,0,0,0.58)"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Ultra-Slim Brushed Metallic Case & Chamfered Bezel */}
        <circle
          cx={cx}
          cy={cy}
          r="134.5"
          fill={`url(#${uid}-bezel-outer)`}
          stroke={`url(#${uid}-bezel-chamfer)`}
          strokeWidth="1.4"
        />

        {/* Delicate Inner Metallic Chamfer Step */}
        <circle
          cx={cx}
          cy={cy}
          r="127"
          fill="#060708"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="0.85"
        />

        {/* Deep Recessed Black AMOLED Glass Housing */}
        <circle
          cx={cx}
          cy={cy}
          r="120.5"
          fill="#020303"
          stroke="rgba(0,0,0,0.9)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Circular AMOLED Display with Deep Inner Shadow & Sapphire Reflection */}
      <div
        style={{
          left: `${screenLeftPct}%`,
          top: `${screenTopPct}%`,
          width: `${screenWidthPct}%`,
          height: `${screenHeightPct}%`,
        }}
        className="absolute z-20 overflow-hidden rounded-full bg-black"
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full scale-[1.015] object-cover object-center"
        />

        {/* Deep Inner Glass Shadow + Subtle Sapphire Specular Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.17) 0%, rgba(255,255,255,0.04) 24%, transparent 46%, transparent 78%, rgba(163,230,53,0.05) 100%)",
            boxShadow:
              "inset 0 0 14px rgba(0,0,0,0.72), inset 0 1.5px 2.5px rgba(255,255,255,0.28), inset 0 -3px 8px rgba(0,0,0,0.75)",
          }}
        />
        {/* Crisp Curved Top-Left Glass Arc */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20%] -left-[14%] h-[54%] w-[76%] -rotate-[24deg] rounded-full bg-gradient-to-b from-white/14 via-white/3 to-transparent blur-[2px]"
        />
      </div>
    </motion.div>
  );
}
