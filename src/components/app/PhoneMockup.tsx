"use client";

import React from "react";

interface PhoneMockupProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Flagship Titanium Smartphone Mockup (Dynamic Island edition)
 * - Ultra-slim brushed titanium outer rail with subtle specular rim
 * - Continuous smooth corners + deep multi-layered 3D shadow
 * - Glossy black Dynamic Island pill with realistic front optical camera dot
 * - Crisp 9:19.6 AMOLED screen surface matching 1080x2354 OpenGym screenshots
 */
export function PhoneMockup({
  src,
  alt,
  className = "",
  priority = false,
}: PhoneMockupProps) {
  return (
    <div
      className={`relative mx-auto select-none ${className}`}
      style={{ aspectRatio: "1080 / 2354" }}
    >
      {/* Multi-layer Ambient + Ground Contact Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 -bottom-6 top-8 rounded-[3.5rem] bg-black/55 blur-3xl"
      />

      {/* Left Physical Titanium Buttons (Action + Volume Up/Down) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[2.5px] top-[15.5%] h-[4.2%] w-[2.5px] rounded-l-sm bg-gradient-to-b from-[#6C737E] via-[#2B3037] to-[#14171B]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[2.5px] top-[22%] h-[7.2%] w-[2.5px] rounded-l-sm bg-gradient-to-b from-[#6C737E] via-[#2B3037] to-[#14171B]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[2.5px] top-[31%] h-[7.2%] w-[2.5px] rounded-l-sm bg-gradient-to-b from-[#6C737E] via-[#2B3037] to-[#14171B]"
      />

      {/* Right Physical Titanium Side Button */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[2.5px] top-[24.5%] h-[10.5%] w-[2.5px] rounded-r-sm bg-gradient-to-b from-[#7B838F] via-[#343A43] to-[#121519]"
      />

      {/* Ultra-Slim Brushed Titanium Outer Frame */}
      <div
        className="relative h-full w-full rounded-[2.85rem] p-[5.5px] sm:rounded-[3.15rem] sm:p-[6.5px]"
        style={{
          background:
            "linear-gradient(142deg, #747B86 0%, #2C3037 22%, #181B1F 52%, #3B414B 78%, #16191D 100%)",
          boxShadow:
            "0 36px 76px -16px rgba(0,0,0,0.75), 0 14px 32px -8px rgba(0,0,0,0.52), 0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 1px rgba(255,255,255,0.45)",
        }}
      >
        {/* Ultra-thin Obsidian Bezel & Active Display */}
        <div
          className="relative h-full w-full overflow-hidden rounded-[2.45rem] bg-[#040505] sm:rounded-[2.7rem]"
          style={{
            boxShadow:
              "inset 0 0 0 2px #050607, inset 0 0 0 3px rgba(255,255,255,0.06)",
          }}
        >
          {/* Glossy Black Dynamic Island Pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] left-1/2 z-30 flex h-[21px] w-[31%] min-w-[74px] -translate-x-1/2 items-center justify-between rounded-full bg-[#040506] px-2.5 sm:top-[13px] sm:h-[24px]"
            style={{
              boxShadow:
                "0 2px 8px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(255,255,255,0.08)",
            }}
          >
            {/* Subtle Infrared Sensor Dot */}
            <span className="h-[5px] w-[5px] rounded-full bg-[#13171D]" />
            {/* Front Optical Camera Lens with Deep Sapphire Glint */}
            <span
              className="relative flex h-[9px] w-[9px] items-center justify-center rounded-full bg-[#0A0E17] ring-1 ring-white/12 sm:h-[10px] sm:w-[10px]"
              style={{
                background:
                  "radial-gradient(circle at 38% 35%, #3B82F6 0%, #1E293B 42%, #05070B 78%)",
              }}
            >
              <span className="h-[2.5px] w-[2.5px] -translate-x-[1px] -translate-y-[1px] rounded-full bg-white/75" />
            </span>
          </div>

          {/* OpenGym Real App Screenshot */}
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover object-top"
          />

          {/* Subtle Diagonal Sapphire Glass Reflection & Edge Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
            style={{
              background:
                "linear-gradient(132deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 24%, transparent 46%, transparent 82%, rgba(163,230,53,0.04) 100%)",
              boxShadow:
                "inset 0 1.5px 2px rgba(255,255,255,0.16), inset 0 -2px 6px rgba(0,0,0,0.45)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
