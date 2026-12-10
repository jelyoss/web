"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Trophy, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";

export function HeroSection() {
  const { openCoachingModal, triggerSupplementTransition } = useApp();

  return (
    <section
      id="top"
      className="relative z-10 flex min-h-[calc(100vh-65px)] items-center text-white"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-4 pt-12 pb-16 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:pt-12 lg:pb-16">
        {/* Left Column (~460px): Editorial Typography & Pill CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="w-full shrink-0 lg:w-[460px]"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5 text-white" aria-hidden="true" />
            <span>01 · THE NATURAL RENAISSANCE</span>
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl xl:text-[56px] xl:leading-[1.05]">
            THE NATURAL{" "}
            <span className="block font-light text-[#D1D5DB]">RENAISSANCE</span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Hành trình kiến tạo hình thể tự nhiên{" "}
            <strong className="font-semibold text-white">
              100% không chất cấm
            </strong>{" "}
            cùng Coach Nguyễn Trung Hậu. Kết hợp khoa học Hypertrophy, dinh
            dưỡng Macro chính xác và kỷ luật sân khấu chuyên nghiệp.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openCoachingModal()}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span>Đăng ký Coaching 1-1</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href="/store"
              onClick={(e) => {
                e.preventDefault();
                triggerSupplementTransition("store", e.currentTarget);
              }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/15"
            >
              <span>Cửa hàng Supplements</span>
            </Link>
          </div>
        </motion.div>

        {/* Right Column (340px-360px): 2 Achievement Cards Tucked at Right Edge */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
          className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px] xl:w-[360px]"
        >
          <div className="min-w-[300px] rounded-2xl border border-white/10 bg-[#141615]/75 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                <Trophy className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#D1D5DB] uppercase">
                  Global Classic · Natural
                </span>
                <h2 className="mt-2 text-base font-bold leading-snug text-white">
                  Top 1 Men&apos;s Bodybuilding Junior
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Vô địch hạng mục VĐV trẻ thể hình tự nhiên, chuẩn tỷ lệ &amp;
                  độ khô sân khấu.
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-[300px] rounded-2xl border border-white/10 bg-[#141615]/75 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#D1D5DB] uppercase">
                  NPC Natural Regional
                </span>
                <h2 className="mt-2 text-base font-bold leading-snug text-white">
                  Top 2 Open Bantamweight - NPC Natural
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Á quân hạng cân mở rộng dưới sự kiểm soát doping nghiêm ngặt.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
