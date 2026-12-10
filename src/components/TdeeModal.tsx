"use client";

import React, { useMemo, useState } from "react";
import { X, Calculator, Flame } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";

export function TdeeModal() {
  const { isTdeeOpen, setTdeeOpen, openCoachingModal } = useApp();

  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState(24);
  const [height, setHeight] = useState(172);
  const [weight, setWeight] = useState(72);
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState<"cut" | "maintain" | "bulk">("cut");

  const stats = useMemo(() => {
    const bmr =
      10 * weight + 6.25 * height - 5 * age + (gender === "male" ? 5 : -161);
    const tdee = Math.round(bmr * activity);
    const targetCalories =
      goal === "cut"
        ? Math.max(1200, tdee - 450)
        : goal === "bulk"
        ? tdee + 300
        : tdee;
    const proteinG = Math.round(weight * 2.2);
    const fatG = Math.round((targetCalories * 0.25) / 9);
    const carbG = Math.max(
      50,
      Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4)
    );
    return {
      bmr: Math.round(bmr),
      tdee,
      targetCalories,
      proteinG,
      fatG,
      carbG,
    };
  }, [age, activity, gender, goal, height, weight]);

  if (!isTdeeOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Công cụ tính TDEE & Macro"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-white/10 bg-[#141615] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-white" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              TÍNH TDEE & MACRO CHUẨN NATURAL
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setTdeeOpen(false)}
            aria-label="Đóng công cụ TDEE"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setGender("male")}
              className={`min-h-[44px] cursor-pointer rounded-xl border text-sm font-bold ${
                gender === "male"
                  ? "border-white/40 bg-white/10 text-white"
                  : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF]"
              }`}
            >
              Nam
            </button>
            <button
              type="button"
              onClick={() => setGender("female")}
              className={`min-h-[44px] cursor-pointer rounded-xl border text-sm font-bold ${
                gender === "female"
                  ? "border-white/40 bg-white/10 text-white"
                  : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF]"
              }`}
            >
              Nữ
            </button>
          </div>

          <CustomSelect
            ariaLabel="Mục tiêu TDEE"
            value={goal}
            onChange={(val) => setGoal(val as "cut" | "maintain" | "bulk")}
            options={[
              { value: "cut", label: "Giảm mỡ / Siết cơ (-450 kcal)" },
              { value: "maintain", label: "Giữ cân & Tái cấu trúc" },
              { value: "bulk", label: "Tăng cân - Tăng cơ (+300 kcal)" },
            ]}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Tuổi
            </label>
            <input
              type="number"
              min="14"
              max="80"
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 20)}
              className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Chiều cao (cm)
            </label>
            <input
              type="number"
              min="130"
              max="220"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value) || 170)}
              className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Cân nặng (kg)
            </label>
            <input
              type="number"
              min="35"
              max="200"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value) || 65)}
              className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
              Mức vận động
            </label>
            <CustomSelect
              ariaLabel="Mức vận động"
              value={String(activity)}
              onChange={(val) => setActivity(Number(val))}
              options={[
                { value: "1.2", label: "Ít vận động (văn phòng)" },
                { value: "1.375", label: "Tập nhẹ 1-3 buổi/tuần" },
                { value: "1.55", label: "Tập vừa 3-5 buổi/tuần" },
                { value: "1.725", label: "Tập nặng 6-7 buổi/tuần" },
              ]}
            />
          </div>
        </div>

        {/* Result Box */}
        <div className="mt-5 rounded-xl border border-white/15 bg-[#0D0F0E] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <p className="text-xs font-semibold text-[#9CA3AF]">
                BMR: <span className="tabular-nums">{stats.bmr}</span> kcal ·
                TDEE: <span className="tabular-nums">{stats.tdee}</span> kcal
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-white">
                <Flame className="h-4 w-4 text-[#D1D5DB]" aria-hidden="true" />
                Mức Calo Mục Tiêu Hàng Ngày
              </p>
            </div>
            <span className="tabular-nums font-display text-3xl font-extrabold text-white">
              {stats.targetCalories} kcal
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-[#141615] p-3">
              <p className="text-xs font-semibold text-[#9CA3AF]">PROTEIN</p>
              <p className="tabular-nums font-display text-2xl font-bold text-white">
                {stats.proteinG}g
              </p>
            </div>
            <div className="rounded-xl bg-[#141615] p-3">
              <p className="text-xs font-semibold text-[#9CA3AF]">CARB</p>
              <p className="tabular-nums font-display text-2xl font-bold text-white">
                {stats.carbG}g
              </p>
            </div>
            <div className="rounded-xl bg-[#141615] p-3">
              <p className="text-xs font-semibold text-[#9CA3AF]">FAT</p>
              <p className="tabular-nums font-display text-2xl font-bold text-[#D1D5DB]">
                {stats.fatG}g
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTdeeOpen(false);
              openCoachingModal();
            }}
            className="mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold transition-colors duration-200 hover:bg-[#E5E7EB]"
          >
            Nhận thực đơn chuẩn theo Macro này cùng Coach
          </button>
        </div>
      </div>
    </div>
  );
}
