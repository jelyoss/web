"use client";

import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";

export function AuthModal() {
  const { authModalTab, openAuthModal, closeAuthModal, setUser, showToast } =
    useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [height, setHeight] = useState("172");
  const [weight, setWeight] = useState("70");
  const [goal, setGoal] = useState<"BULK" | "CUT" | "CONTEST_PREP">("CUT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalTab) return null;

  const isLogin = authModalTab === "login";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const payload = isLogin
        ? { email, password }
        : {
            email,
            password,
            fullName,
            phone: phone || undefined,
            height: height ? Number(height) : undefined,
            weight: weight ? Number(weight) : undefined,
            goal,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Thao tác thất bại.");
        return;
      }

      setUser(json.data.user);
      closeAuthModal();
      showToast(
        isLogin
          ? `Chào mừng ${json.data.user.fullName} quay trở lại!`
          : "Đăng ký tài khoản JELYOS thành công!"
      );
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isLogin ? "Đăng nhập tài khoản" : "Đăng ký tài khoản"}
    >
      <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-[#141615] p-5 shadow-2xl sm:max-h-[92dvh] sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-white"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              {isLogin ? "ĐĂNG NHẬP JELYOS" : "TẠO HỒ SƠ HỌC VIÊN"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Đóng cửa sổ"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0D0F0E] p-1">
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal("login");
            }}
            className={`min-h-[44px] cursor-pointer rounded-lg text-sm font-bold transition-all duration-200 ${
              isLogin
                ? "bg-white text-[#0D0F0E] "
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal("register");
            }}
            className={`min-h-[44px] cursor-pointer rounded-lg text-sm font-bold transition-all duration-200 ${
              !isLogin
                ? "bg-white text-[#0D0F0E] "
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            Đăng ký mới
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          {error && (
            <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-sm text-[#EF4444]">
              {error}
            </p>
          )}

          {!isLogin && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                    Chiều cao (cm)
                  </label>
                  <input
                    type="number"
                    min="120"
                    max="230"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                    Cân nặng (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="35"
                    max="200"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                    Mục tiêu
                  </label>
                  <CustomSelect
                    ariaLabel="Mục tiêu"
                    size="sm"
                    value={goal}
                    onChange={(val) =>
                      setGoal(val as "BULK" | "CUT" | "CONTEST_PREP")
                    }
                    options={[
                      { value: "CUT", label: "Giảm mỡ" },
                      { value: "BULK", label: "Tăng cơ" },
                      { value: "CONTEST_PREP", label: "Thi đấu" },
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                  Số điện thoại (Zalo)
                </label>
                <input
                  type="tel"
                  placeholder="0909xxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Tối thiểu 6 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold transition-colors duration-200 hover:bg-[#E5E7EB] disabled:opacity-60"
          >
            {loading
              ? "Đang xử lý..."
              : isLogin
              ? "Đăng nhập ngay"
              : "Hoàn tất đăng ký"}
          </button>
        </form>
      </div>
    </div>
  );
}
