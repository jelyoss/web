"use client";

import React, { useState } from "react";
import { X, Trophy, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import type { CoachingPackageDTO } from "@/types/domain";
import {
  GoalTagInput,
  HoldToConfirmButton,
  NumberStepper,
  OdometerCounter,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
  SpringyInput,
  StepProgressBar,
  type ButtonAsyncState,
  useTactileMotion,
} from "@/components/motion";

const COACHING_GOAL_TAGS = [
  "Giảm mỡ bụng dưới",
  "Tăng cơ nạc tự nhiên",
  "Tập 4 buổi/tuần",
  "Tập 5–6 buổi/tuần",
  "Chuẩn bị thi đấu",
];

const MODAL_STEPS = [
  { number: "01", title: "Tài khoản" },
  { number: "02", title: "Chỉ số cơ thể" },
  { number: "03", title: "Giữ xác nhận" },
];

export function CoachingModal() {
  const { selectedCoachingPkg } = useApp();
  if (!selectedCoachingPkg) return null;
  return (
    <CoachingModalContent
      key={selectedCoachingPkg.id}
      selectedCoachingPkg={selectedCoachingPkg}
    />
  );
}

function CoachingModalContent({
  selectedCoachingPkg,
}: {
  selectedCoachingPkg: CoachingPackageDTO;
}) {
  const { user, setUser, closeCoachingModal, showToast } = useApp();
  const { reduced } = useTactileMotion();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [startWeight, setStartWeight] = useState(() =>
    user?.weight ? Number(user.weight) : 72
  );
  const [targetWeight, setTargetWeight] = useState(66);
  const [goalTags, setGoalTags] = useState<string[]>(["Tập 4 buổi/tuần"]);
  const [clientNotes, setClientNotes] = useState("");
  const [submitState, setSubmitState] = useState<ButtonAsyncState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const inferGoal = (slug: string) => {
    if (slug.includes("bulk")) return "BULK";
    if (slug.includes("contest")) return "CONTEST_PREP";
    return "CUT";
  };

  const activeStep = done
    ? 2
    : user || (fullName.trim() && phone.trim() && email.trim() && password.length >= 6)
    ? clientNotes.trim() || goalTags.length > 0
      ? 2
      : 1
    : 0;

  const submitRegistration = async () => {
    setError(null);

    if (!user) {
      if (!fullName.trim() || !phone.trim() || !email.trim()) {
        setError("Vui lòng điền đầy đủ Họ tên, Số Zalo và Email đăng nhập.");
        setSubmitState("idle");
        return;
      }
      if (password.length < 6) {
        setError("Mật khẩu tài khoản học viên cần tối thiểu 6 ký tự.");
        setSubmitState("idle");
        return;
      }
    }

    const composedNotes = [
      goalTags.length > 0 ? `[Mục tiêu: ${goalTags.join(", ")}]` : "",
      clientNotes.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    if (!composedNotes) {
      setError("Vui lòng chọn ít nhất một thẻ mục tiêu hoặc nhập ghi chú tập luyện.");
      setSubmitState("idle");
      return;
    }

    setSubmitState("loading");

    try {
      // Register user seamlessly if not logged in
      if (!user) {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            phone,
            password: password || "Jelyos@2026",
            weight: startWeight || undefined,
            goal: inferGoal(selectedCoachingPkg.slug),
          }),
        });
        const regJson = await regRes.json();
        if (!regRes.ok || !regJson.success) {
          setError(
            regJson.error ||
              "Không thể tạo tài khoản. Nếu đã có tài khoản, vui lòng Đăng nhập trước."
          );
          setSubmitState("idle");
          return;
        }
        setUser(regJson.data.user);
      }

      const subRes = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedCoachingPkg.id,
          startWeight: startWeight || undefined,
          targetWeight: targetWeight || undefined,
          clientNotes: composedNotes,
        }),
      });
      const subJson = await subRes.json();
      if (!subRes.ok || !subJson.success) {
        setError(subJson.error || "Không thể gửi đăng ký gói Coaching.");
        setSubmitState("idle");
        return;
      }

      setSubmitState("success");
      showToast("Đã gửi đăng ký gói Coaching thành công!");
      setTimeout(() => setDone(true), 520);
    } catch {
      setError("Lỗi kết nối máy chủ.");
      setSubmitState("idle");
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="coaching-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={closeCoachingModal}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Đăng ký gói Coaching"
      >
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
          transition={SPRING_SNAPPY}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-[#141615] p-5 shadow-2xl sm:max-h-[92dvh] sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedCoachingPkg.durationWeeks} Tuần ·</span>
                <OdometerCounter
                  value={selectedCoachingPkg.price}
                  format="vnd"
                  suffix="₫"
                  trigger="mount"
                />
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
                {selectedCoachingPkg.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeCoachingModal}
              aria-label="Đóng biểu mẫu đăng ký"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 border-y border-white/10 py-3.5">
            <StepProgressBar steps={MODAL_STEPS} activeStep={activeStep} compact />
          </div>

          {done ? (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING_BOUNCY}
              className="mt-6 rounded-xl border border-[#22C55E]/40 bg-[#0D0F0E] p-5 text-center"
            >
              <CheckCircle2
                className="mx-auto h-10 w-10 text-emerald-400"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-2xl font-bold text-white">
                ĐĂNG KÝ THÀNH CÔNG!
              </h3>
              <p className="mt-2 text-sm text-[#9CA3AF]">
                Hồ sơ của bạn đã được lưu vào hệ thống. Coach Nguyễn Trung Hậu sẽ
                liên hệ tư vấn và gửi lịch tập + thực đơn cá nhân hóa trong vòng
                24h.
              </p>
              <button
                type="button"
                onClick={closeCoachingModal}
                className="mt-5 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-white font-bold text-[#0D0F0E] hover:bg-[#E5E7EB]"
              >
                Hoàn tất
              </button>
            </motion.div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitRegistration();
              }}
              className="mt-5 space-y-4"
            >
              {error && (
                <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
                  {error}
                </p>
              )}

              {!user && (
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0D0F0E]/60 p-3.5">
                  <p className="text-xs font-semibold text-white">
                    Thông tin học viên (tự động tạo tài khoản theo dõi tiến độ)
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <SpringyInput
                      id="cm-fullname"
                      label="Họ và tên"
                      required
                      value={fullName}
                      onChange={setFullName}
                    />
                    <SpringyInput
                      id="cm-phone"
                      label="Số Zalo liên hệ"
                      type="tel"
                      required
                      value={phone}
                      onChange={setPhone}
                    />
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <SpringyInput
                      id="cm-email"
                      label="Email đăng nhập"
                      type="email"
                      required
                      value={email}
                      onChange={setEmail}
                    />
                    <SpringyInput
                      id="cm-password"
                      label="Mật khẩu (>= 6 ký tự)"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={setPassword}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0D0F0E]/75 p-3">
                  <span className="text-xs font-semibold text-[#9CA3AF]">
                    Cân nặng hiện tại
                  </span>
                  <NumberStepper
                    value={startWeight}
                    min={35}
                    max={200}
                    step={0.5}
                    unit="kg"
                    onChange={setStartWeight}
                  />
                </div>
                <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0D0F0E]/75 p-3">
                  <span className="text-xs font-semibold text-[#9CA3AF]">
                    Cân nặng mục tiêu
                  </span>
                  <NumberStepper
                    value={targetWeight}
                    min={35}
                    max={200}
                    step={0.5}
                    unit="kg"
                    onChange={setTargetWeight}
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#9CA3AF]">
                  Chọn nhanh mục tiêu tập luyện
                </p>
                <GoalTagInput
                  presets={COACHING_GOAL_TAGS}
                  selected={goalTags}
                  onChange={setGoalTags}
                  placeholder="Gõ thêm mục tiêu (VD: Cải thiện lưng vai)..."
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                  Ghi chú thêm về lịch sinh hoạt (không bắt buộc nếu đã chọn thẻ)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ví dụ: Đi làm giờ hành chính, tập tối 19h..."
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F0E] p-3 text-sm text-white placeholder-[#6B7280] focus:border-white/50 focus:outline-none"
                />
              </div>

              {/* Hold-to-Confirm Tactile Button with Filling Progress Bar */}
              <div className="space-y-1.5">
                <HoldToConfirmButton
                  onConfirm={submitRegistration}
                  state={submitState}
                  idleLabel="Nhấn giữ 1 giây để xác nhận đăng ký gói"
                  holdingLabel="Đang giữ xác nhận..."
                  loadingLabel="Đang gửi hồ sơ Coaching..."
                  confirmedLabel="Đăng ký thành công!"
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full bg-white px-5 text-sm font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB] disabled:opacity-60"
                />
                <p className="text-center text-[11px] text-[#9CA3AF]">
                  Giữ chuột hoặc chạm giữ để hoàn tất xác nhận (tránh bấm nhầm)
                </p>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
