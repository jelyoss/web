"use client";

import React, { useState } from "react";
import {
  Dumbbell,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";

const GOAL_OPTIONS = [
  { value: "Giảm cân - Giảm mỡ", label: "Giảm cân - Giảm mỡ" },
  { value: "Tăng cân - Tăng cơ", label: "Tăng cân - Tăng cơ" },
  { value: "Coaching Thi đấu", label: "Coaching Thi đấu" },
  { value: "Tư vấn Supplement", label: "Tư vấn Supplement" },
];

export function Footer() {
  const { showToast } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("Giảm cân - Giảm mỡ");
  const [submitted, setSubmitted] = useState(false);

  const handleConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast("Đã nhận yêu cầu tư vấn miễn phí! Coach sẽ liên hệ qua Zalo.");
    setName("");
    setPhone("");
  };

  return (
    <footer
      id="join"
      className="relative z-10 border-t border-white/10 bg-[#0D0F0E]/85 pt-20 pb-10 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-12">
          {/* Brand & Gym Contact Info */}
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              05 · JOIN JELYOS
            </span>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
                <Dumbbell className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-white">
                  JELYOS <span className="font-light text-[#9CA3AF]">COACHING</span>
                </p>
                <p className="text-xs font-medium text-[#9CA3AF]">
                  Nguyễn Trung Hậu · Natural Bodybuilding &amp; Supplements
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9CA3AF]">
              Xây dựng hình thể tự nhiên, bền vững và khoa học. Nhận Coaching
              Online toàn quốc &amp; Coaching trực tiếp 1-1 tại phòng gym ở TP.
              Hồ Chí Minh.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#9CA3AF]">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span>
                  Phòng Gym Coaching trực tiếp: Quận 3 &amp; Quận 10, TP. Hồ Chí
                  Minh
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="font-numeric font-semibold text-white">
                  Zalo / Hotline: 0909 123 456
                </span>
              </li>
            </ul>

            {/* Social Links */}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://zalo.me/0909123456"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
              >
                <span>Zalo OA</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
              >
                <span>Facebook</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
              >
                <span>TikTok</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Free Consultation Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#141615]/85 p-6 backdrop-blur-md sm:p-8">
              <h3 className="text-2xl font-extrabold text-white uppercase sm:text-3xl">
                ĐĂNG KÝ NHẬN TƯ VẤN{" "}
                <span className="font-light text-[#9CA3AF]">MIỄN PHÍ 1-1</span>
              </h3>
              <p className="mt-1.5 text-sm text-[#9CA3AF]">
                Để lại thông tin để Coach Nguyễn Trung Hậu đánh giá chỉ số cơ
                thể và đề xuất lộ trình phù hợp nhất cho bạn.
              </p>

              {submitted ? (
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/20 bg-white/5 p-4 text-sm font-medium text-white">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    Cảm ơn bạn! Yêu cầu tư vấn đã được ghi nhận, chúng tôi sẽ
                    phản hồi qua Zalo trong thời gian sớm nhất.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleConsultation}
                  className="mt-5 grid gap-3 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Họ và tên"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Số điện thoại / Zalo"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white focus:outline-none"
                  />
                  <CustomSelect
                    ariaLabel="Mục tiêu tư vấn"
                    value={goal}
                    onChange={setGoal}
                    options={GOAL_OPTIONS}
                  />
                  <button
                    type="submit"
                    className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB] sm:col-span-3"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Gửi yêu cầu tư vấn miễn phí</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs text-[#6B7280] sm:flex-row">
          <p>
            © 2026 JELYOS COACHING (Nguyễn Trung Hậu). All rights reserved.
          </p>
          <p>Natural Bodybuilding · Evidence-Based Nutrition &amp; Training</p>
        </div>
      </div>
    </footer>
  );
}
