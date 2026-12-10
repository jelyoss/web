"use client";

import React, { useEffect } from "react";
import { Check, Crown, ArrowRight, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { formatVND } from "@/lib/format";
import type { CoachingPackageDTO } from "@/types/domain";

export function CoachingSection({
  packages,
}: {
  packages: CoachingPackageDTO[];
}) {
  const { openCoachingModal, setCoachingPackages } = useApp();

  useEffect(() => {
    setCoachingPackages(packages);
  }, [packages, setCoachingPackages]);

  return (
    <section
      id="coaching"
      className="relative z-20 border-t border-white/10 bg-[#0D0F0E]/80 py-20 backdrop-blur-[2px] lg:py-28"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="relative z-20 mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
            03 · COACHING PROGRAMS
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
            CHỌN LỘ TRÌNH CHINH PHỤC{" "}
            <span className="font-light text-[#9CA3AF]">HÌNH THỂ MỤC TIÊU</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
            Mỗi gói Coaching đều được thiết kế giáo án riêng theo chỉ số cơ thể,
            lịch sinh hoạt và theo dõi check-in hàng tuần cùng Coach Nguyễn
            Trung Hậu.
          </p>
        </div>

        {/* 3 Coaching Cards Grid */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg, idx) => {
            const highlighted = pkg.isHighlighted;
            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-all duration-200 ${
                  highlighted
                    ? "border-white/35 bg-[#141615]/85 shadow-[0_0_50px_rgba(255,255,255,0.07)] hover:border-white/60"
                    : "border-white/10 bg-[#141615]/75 hover:border-white/30"
                }`}
              >
                <div>
                  {/* Top Badge & Duration */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {pkg.badge && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase ${
                          highlighted
                            ? "bg-white text-[#0D0F0E]"
                            : "border border-white/15 bg-white/5 text-[#D1D5DB]"
                        }`}
                      >
                        {highlighted && (
                          <Crown className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{pkg.badge}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9CA3AF]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {pkg.durationWeeks} Tuần
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {pkg.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                    {pkg.subtitle}
                  </p>

                  {/* Price */}
                  <div className="mt-5 flex items-baseline gap-2 border-y border-white/10 py-4">
                    <span className="font-numeric text-3xl font-bold text-white sm:text-4xl">
                      {formatVND(pkg.price)}
                    </span>
                    <span className="text-sm text-[#9CA3AF]">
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

                {/* Action Button */}
                <button
                  type="button"
                  onClick={() => openCoachingModal(pkg)}
                  className={`mt-8 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white ${
                    highlighted
                      ? "bg-white text-[#0D0F0E] hover:bg-[#E5E7EB]"
                      : "border border-white/25 bg-transparent text-white hover:bg-white hover:text-[#0D0F0E]"
                  }`}
                >
                  <span>Đăng ký tư vấn</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
