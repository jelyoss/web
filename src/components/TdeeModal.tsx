"use client";

import React, { useMemo, useState } from "react";
import { X, Calculator, Flame } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import {
  JellySlider,
  MagneticWrapper,
  OdometerCounter,
  SegmentedControl,
  SPRING_SNAPPY,
  useTactileMotion,
} from "@/components/motion";

export function TdeeModal() {
  const { isTdeeOpen, setTdeeOpen, openCoachingModal } = useApp();
  const { reduced } = useTactileMotion();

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
    <AnimatePresence>
      <motion.div
        key="tdee-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={() => setTdeeOpen(false)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Công cụ tính TDEE & Macro"
      >
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
          transition={SPRING_SNAPPY}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#141615] p-5 shadow-2xl sm:max-h-[92dvh] sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-white" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                TÍNH TDEE &amp; MACRO CHUẨN NATURAL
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

          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedControl<"male" | "female">
                layoutId="tdee-modal-gender"
                value={gender}
                onChange={setGender}
                options={[
                  { value: "male", label: "Nam" },
                  { value: "female", label: "Nữ" },
                ]}
              />

              <SegmentedControl<"cut" | "maintain" | "bulk">
                layoutId="tdee-modal-goal"
                value={goal}
                onChange={setGoal}
                options={[
                  { value: "cut", label: "Giảm mỡ" },
                  { value: "maintain", label: "Giữ cân" },
                  { value: "bulk", label: "Tăng cơ" },
                ]}
              />
            </div>

            {/* Jelly Sliders + Number Steppers */}
            <div className="space-y-4 rounded-xl border border-white/10 bg-[#0D0F0E]/60 p-4">
              <JellySlider
                id="modal-age"
                label="Tuổi"
                value={age}
                min={14}
                max={75}
                step={1}
                unit=" tuổi"
                onChange={setAge}
              />
              <JellySlider
                id="modal-height"
                label="Chiều cao"
                value={height}
                min={135}
                max={210}
                step={1}
                unit=" cm"
                onChange={setHeight}
              />
              <JellySlider
                id="modal-weight"
                label="Cân nặng"
                value={weight}
                min={38}
                max={160}
                step={0.5}
                unit=" kg"
                onChange={setWeight}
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

          {/* Result Box with live Odometer Counters */}
          <div className="mt-5 rounded-xl border border-white/15 bg-[#0D0F0E] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF]">
                  BMR:{" "}
                  <OdometerCounter
                    value={stats.bmr}
                    trigger="mount"
                    className="text-white"
                  />{" "}
                  kcal · TDEE:{" "}
                  <OdometerCounter
                    value={stats.tdee}
                    trigger="mount"
                    className="text-white"
                  />{" "}
                  kcal
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-white">
                  <Flame className="h-4 w-4 text-[#D1D5DB]" aria-hidden="true" />
                  Mức Calo Mục Tiêu Hàng Ngày
                </p>
              </div>
              <span className="font-display text-3xl font-extrabold text-white">
                <OdometerCounter
                  value={stats.targetCalories}
                  suffix=" kcal"
                  trigger="mount"
                />
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#141615] p-3">
                <p className="text-xs font-semibold text-[#9CA3AF]">PROTEIN</p>
                <p className="font-display text-2xl font-bold text-white">
                  <OdometerCounter
                    value={stats.proteinG}
                    suffix="g"
                    trigger="mount"
                  />
                </p>
              </div>
              <div className="rounded-xl bg-[#141615] p-3">
                <p className="text-xs font-semibold text-[#9CA3AF]">CARB</p>
                <p className="font-display text-2xl font-bold text-white">
                  <OdometerCounter
                    value={stats.carbG}
                    suffix="g"
                    trigger="mount"
                  />
                </p>
              </div>
              <div className="rounded-xl bg-[#141615] p-3">
                <p className="text-xs font-semibold text-[#9CA3AF]">FAT</p>
                <p className="font-display text-2xl font-bold text-[#D1D5DB]">
                  <OdometerCounter
                    value={stats.fatG}
                    suffix="g"
                    trigger="mount"
                  />
                </p>
              </div>
            </div>

            <MagneticWrapper strength={0.2} className="mt-4 w-full">
              <button
                type="button"
                onClick={() => {
                  setTdeeOpen(false);
                  openCoachingModal();
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-bold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB]"
              >
                Nhận thực đơn chuẩn theo Macro này cùng Coach
              </button>
            </MagneticWrapper>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
