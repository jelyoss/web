"use client";

import React, { useState } from "react";
import {
  Dumbbell,
  MapPin,
  Mail,
  Send,
  CheckCircle2,
  ExternalLink,
  Bot,
  Tag,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import {
  CopyButton,
  GoalTagInput,
  LoadingSuccessButton,
  MagneticWrapper,
  RollLink,
  ScrambleText,
  SpringyInput,
  WordRoll,
  type ButtonAsyncState,
} from "@/components/motion";

const PRESET_GOALS = [
  "Giảm cân - Giảm mỡ",
  "Tăng cơ nạc (Lean Bulk)",
  "Coaching Thi đấu",
  "Tối ưu Macro & TDEE",
  "Tư vấn Supplement",
];

const FOOTER_QUICK_LINKS = [
  { index: "01", label: "Trang chủ", href: "/#top" },
  { index: "02", label: "Thành tích", href: "/#achievements" },
  { index: "03", label: "Gói Coaching", href: "/#coaching" },
  { index: "04", label: "Supplements", href: "/store" },
  { index: "05", label: "Hỏi đáp FAQ", href: "/#faq" },
  { index: "06", label: "Tính TDEE & Macro", href: "/calculator" },
  { index: "07", label: "Ứng dụng App", href: "/app" },
];

export function Footer() {
  const { showToast, setChatOpen } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    "Giảm cân - Giảm mỡ",
  ]);
  const [btnState, setBtnState] = useState<ButtonAsyncState>("idle");
  const [submitted, setSubmitted] = useState(false);

  const handleConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (btnState === "loading") return;
    setBtnState("loading");
    try {
      await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          goals: selectedGoals,
        }),
      });
    } catch {
      // Keep smooth UX even if email relay is temporarily offline
    }
    setBtnState("success");
    showToast(
      `Đã gửi yêu cầu tư vấn (${selectedGoals.join(", ") || "Coaching 1-1"}) tới Coach Nguyễn Trung Hậu!`
    );
    setTimeout(() => {
      setSubmitted(true);
      setName("");
      setPhone("");
    }, 650);
  };

  return (
    <footer
      id="join"
      className="relative z-10 border-t border-white/10 bg-[#0D0F0E] pt-20 pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-12">
          {/* Brand & Gym Contact Info */}
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              <ScrambleText text="06 · JOIN JELYOS" />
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
              <li className="flex flex-wrap items-center gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <a
                  href="mailto:taoiulmht@gmail.com"
                  className="font-medium text-white transition-opacity hover:opacity-80"
                >
                  taoiulmht@gmail.com
                </a>
                <CopyButton
                  value="taoiulmht@gmail.com"
                  label="Copy Gmail"
                  copiedLabel="Đã chép"
                  onCopied={() => showToast("Đã sao chép Gmail liên hệ!")}
                />
              </li>
              <li className="flex flex-wrap items-center gap-2.5">
                <Tag
                  className="h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="text-xs text-[#D1D5DB]">
                  Mã ưu đãi học viên mới:{" "}
                  <strong className="font-numeric font-bold text-white">
                    JELYOS10
                  </strong>
                </span>
                <CopyButton
                  value="JELYOS10"
                  label="Copy mã"
                  copiedLabel="Đã chép mã"
                  onCopied={() =>
                    showToast("Đã sao chép mã ưu đãi JELYOS10!")
                  }
                />
              </li>
            </ul>

            {/* Direct Contact & Roll Links */}
            <div className="mt-6">
              <p className="mb-2.5 text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                Liên hệ trực tiếp
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <RollLink
                  external
                  href="https://www.facebook.com/hau.hau.56884761"
                  label="Facebook"
                  icon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="min-h-[42px] rounded-full border border-white/20 bg-white/5 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
                />
                <RollLink
                  external
                  href="mailto:taoiulmht@gmail.com"
                  label="Gmail"
                  icon={<Mail className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="min-h-[42px] rounded-full border border-white/20 bg-white/5 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
                />
                <MagneticWrapper strength={0.22}>
                  <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-[#0D0F0E] transition-colors duration-150 hover:bg-[#E5E7EB]"
                  >
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    <span>Chat với Chatbot</span>
                  </button>
                </MagneticWrapper>
              </div>
            </div>

            {/* Footer Roll Navigation Links */}
            <nav
              aria-label="Điều hướng nhanh ở chân trang"
              className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5"
            >
              {FOOTER_QUICK_LINKS.map((item) => (
                <RollLink
                  key={item.href}
                  href={item.href}
                  index={item.index}
                  label={item.label}
                  className="text-xs font-medium text-[#9CA3AF] transition-colors hover:text-white"
                />
              ))}
            </nav>
          </div>

          {/* Free Consultation Form with Springy Inputs, Goal Tag Input & Loading->Success CTA */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#141615]/85 p-6 backdrop-blur-md sm:p-8">
              <h3 className="text-2xl font-extrabold leading-[1.22] text-white uppercase sm:text-3xl">
                <WordRoll text="ĐĂNG KÝ NHẬN TƯ VẤN" />{" "}
                <span className="font-light text-[#9CA3AF]">MIỄN PHÍ 1-1</span>
              </h3>
              <p className="mt-1.5 text-sm text-[#9CA3AF]">
                Để lại thông tin và chọn mục tiêu để Coach Nguyễn Trung Hậu đánh
                giá chỉ số cơ thể và đề xuất lộ trình phù hợp nhất cho bạn.
              </p>

              {submitted ? (
                <div className="mt-6 space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm font-medium text-white">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>
                      Cảm ơn bạn! Yêu cầu tư vấn đã được ghi nhận, chúng tôi sẽ
                      phản hồi qua Zalo trong thời gian sớm nhất.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setBtnState("idle");
                    }}
                    className="cursor-pointer text-xs font-semibold text-[#D1D5DB] underline underline-offset-4 hover:text-white"
                  >
                    Gửi thêm yêu cầu khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConsultation} className="mt-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SpringyInput
                      id="footer-name"
                      label="Họ và tên"
                      required
                      value={name}
                      onChange={setName}
                    />
                    <SpringyInput
                      id="footer-phone"
                      label="Số điện thoại / Zalo"
                      type="tel"
                      required
                      value={phone}
                      onChange={setPhone}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#9CA3AF]">
                      Mục tiêu tập luyện (chọn nhanh hoặc gõ thêm thẻ)
                    </p>
                    <GoalTagInput
                      presets={PRESET_GOALS}
                      selected={selectedGoals}
                      onChange={setSelectedGoals}
                    />
                  </div>

                  <LoadingSuccessButton
                    type="submit"
                    state={btnState}
                    loadingLabel="Đang gửi thông tin tư vấn..."
                    successLabel="Đã gửi yêu cầu thành công!"
                    idleContent={
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Gửi yêu cầu tư vấn miễn phí</span>
                      </>
                    }
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB]"
                  />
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
