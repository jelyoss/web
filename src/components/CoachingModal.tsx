"use client";

import React, { useEffect, useState } from "react";
import { X, Trophy, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatVND } from "@/lib/format";

export function CoachingModal() {
  const {
    user,
    setUser,
    selectedCoachingPkg,
    closeCoachingModal,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [startWeight, setStartWeight] = useState("72");
  const [targetWeight, setTargetWeight] = useState("66");
  const [clientNotes, setClientNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (user?.weight) {
      setStartWeight(String(user.weight));
    }
    setDone(false);
    setError(null);
  }, [selectedCoachingPkg, user]);

  if (!selectedCoachingPkg) return null;

  const inferGoal = (slug: string) => {
    if (slug.includes("bulk")) return "BULK";
    if (slug.includes("contest")) return "CONTEST_PREP";
    return "CUT";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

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
            weight: Number(startWeight) || undefined,
            goal: inferGoal(selectedCoachingPkg.slug),
          }),
        });
        const regJson = await regRes.json();
        if (!regRes.ok || !regJson.success) {
          setError(
            regJson.error ||
              "Không thể tạo tài khoản. Nếu đã có tài khoản, vui lòng Đăng nhập trước."
          );
          return;
        }
        setUser(regJson.data.user);
      }

      const subRes = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedCoachingPkg.id,
          startWeight: Number(startWeight) || undefined,
          targetWeight: Number(targetWeight) || undefined,
          clientNotes,
        }),
      });
      const subJson = await subRes.json();
      if (!subRes.ok || !subJson.success) {
        setError(subJson.error || "Không thể gửi đăng ký gói Coaching.");
        return;
      }

      setDone(true);
      showToast("Đã gửi đăng ký gói Coaching thành công!");
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Đăng ký gói Coaching"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/20 bg-[#141615] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedCoachingPkg.durationWeeks} Tuần ·{" "}
              {formatVND(selectedCoachingPkg.price)}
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

        {done ? (
          <div className="mt-6 rounded-xl border border-[#22C55E]/40 bg-[#0D0F0E] p-5 text-center">
            <CheckCircle2
              className="mx-auto h-10 w-10 text-[#D1D5DB]"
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
              className="mt-5 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] font-bold  hover:bg-[#E5E7EB]"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            {error && (
              <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
                {error}
              </p>
            )}

            {!user && (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#0D0F0E]/70 p-3.5">
                <p className="text-xs font-semibold text-white">
                  Thông tin học viên (tự động tạo tài khoản theo dõi tiến độ)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Họ và tên"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Số Zalo liên hệ"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="email"
                    required
                    placeholder="Email đăng nhập"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Mật khẩu (>= 6 ký tự)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                  Cân nặng hiện tại (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={startWeight}
                  onChange={(e) => setStartWeight(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                  Cân nặng mục tiêu (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                Mô tả mục tiêu thể hình & lịch sinh hoạt
              </label>
              <textarea
                rows={3}
                required
                placeholder="Ví dụ: Tập 4 buổi/tuần, muốn giảm mỡ bụng dưới từ 80kg xuống 72kg trong 12 tuần..."
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0D0F0E] p-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold transition-colors duration-200 hover:bg-[#E5E7EB] disabled:opacity-60"
            >
              {submitting ? "Đang gửi hồ sơ..." : "Xác nhận đăng ký gói Coaching"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
