"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Flame,
  Trophy,
  Check,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import type { CoachingPackageDTO } from "@/types/domain";
import {
  JellySlider,
  MagneticWrapper,
  OdometerCounter,
  ScrambleText,
  SegmentedControl,
  WordRoll,
} from "@/components/motion";

const ACTIVITY_OPTIONS = [
  { value: 1.2, label: "Ít vận động (Văn phòng, không tập)" },
  { value: 1.375, label: "Nhẹ nhàng (Tập 1–3 buổi / tuần)" },
  { value: 1.55, label: "Trung bình (Tập gym 3–5 buổi / tuần)" },
  { value: 1.725, label: "Nặng (Tập cường độ cao 6–7 buổi / tuần)" },
  { value: 1.9, label: "Vận động viên (2 buổi / ngày hoặc lao động nặng)" },
];

export function MacroCalculatorClient({
  packages,
}: {
  packages: CoachingPackageDTO[];
}) {
  const { openCoachingModal, setCoachingPackages } = useApp();

  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState(24);
  const [height, setHeight] = useState(172);
  const [weight, setWeight] = useState(74);
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState<"cut" | "maintain" | "bulk">("cut");

  useEffect(() => {
    setCoachingPackages(packages);
  }, [packages, setCoachingPackages]);

  const result = useMemo(() => {
    const safeAge = Math.max(14, Math.min(85, age || 24));
    const safeHeight = Math.max(130, Math.min(220, height || 170));
    const safeWeight = Math.max(35, Math.min(200, weight || 70));

    const bmr =
      10 * safeWeight +
      6.25 * safeHeight -
      5 * safeAge +
      (gender === "male" ? 5 : -161);
    const tdee = Math.round(bmr * activity);

    const targetCalories =
      goal === "cut"
        ? Math.max(1200, Math.round(tdee * 0.8))
        : goal === "bulk"
        ? Math.round(tdee * 1.12)
        : tdee;

    // Protein: 2.2g/kg for cut, 2.0g/kg for maintain/bulk
    const proteinGrams = Math.round(
      safeWeight * (goal === "cut" ? 2.2 : 2.0)
    );
    const proteinKcal = proteinGrams * 4;

    // Fat: 25% of calories
    const fatKcal = Math.round(targetCalories * 0.25);
    const fatGrams = Math.round(fatKcal / 9);

    // Carb: remaining calories
    const carbKcal = Math.max(200, targetCalories - proteinKcal - fatKcal);
    const carbGrams = Math.round(carbKcal / 4);

    const totalMacroKcal = proteinKcal + carbKcal + fatKcal;
    const proteinPct = Math.round((proteinKcal / totalMacroKcal) * 100);
    const fatPct = Math.round((fatKcal / totalMacroKcal) * 100);
    const carbPct = Math.max(0, 100 - proteinPct - fatPct);

    return {
      bmr: Math.round(bmr),
      tdee,
      targetCalories,
      proteinGrams,
      carbGrams,
      fatGrams,
      proteinKcal,
      carbKcal,
      fatKcal,
      proteinPct,
      carbPct,
      fatPct,
    };
  }, [activity, age, gender, goal, height, weight]);

  // Match recommended package from DB
  const recommendedPkg = useMemo(() => {
    if (packages.length === 0) return null;
    if (goal === "bulk") {
      return packages.find((p) => p.slug.includes("bulk")) ?? packages[0];
    }
    if (goal === "cut") {
      return packages.find((p) => p.slug.includes("cutting")) ?? packages[0];
    }
    return (
      packages.find((p) => p.isHighlighted) ??
      packages.find((p) => p.slug.includes("cutting")) ??
      packages[0]
    );
  }, [goal, packages]);

  // SVG Donut geometry
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const proteinLen = (result.proteinPct / 100) * circumference;
  const carbLen = (result.carbPct / 100) * circumference;
  const fatLen = (result.fatPct / 100) * circumference;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Quay về Trang chủ</span>
      </Link>

      <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141615] px-3.5 py-1 text-xs font-bold tracking-wider text-white uppercase">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <ScrambleText
              text="Công Cụ Khoa Học Natural Bodybuilding"
              trigger="mount"
            />
          </span>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white uppercase sm:text-5xl">
            <WordRoll text="TÍNH TDEE & MACRO MỤC TIÊU" trigger="mount" />
          </h1>
        </div>
        <p className="max-w-md text-sm text-[#9CA3AF]">
          Áp dụng công thức Mifflin-St Jeor kết hợp tỷ lệ Đạm tối ưu bảo toàn
          cơ bắp tự nhiên (2.0g–2.2g Protein/kg). Kéo thanh trượt dẻo để xem
          chỉ số cập nhật tức thì.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Interactive Jelly Sliders + Number Steppers + Segmented Controls */}
        <section
          aria-label="Thông số cơ thể"
          className="rounded-2xl border border-white/10 bg-[#141615] p-6 lg:col-span-5"
        >
          <h2 className="font-display text-2xl font-bold text-white">
            NHẬP CHỈ SỐ CƠ THỂ
          </h2>

          <div className="mt-5 space-y-5">
            <div>
              <span className="mb-2 block text-xs font-semibold text-[#9CA3AF]">
                Giới tính
              </span>
              <SegmentedControl<"male" | "female">
                layoutId="calc-gender-pill"
                value={gender}
                onChange={setGender}
                className="w-full justify-between [&>button]:flex-1"
                options={[
                  { value: "male", label: "Nam" },
                  { value: "female", label: "Nữ" },
                ]}
              />
            </div>

            {/* Tactile Jelly Sliders paired with Number Steppers */}
            <div className="space-y-5 rounded-xl border border-white/10 bg-[#0D0F0E]/65 p-4">
              <JellySlider
                id="calc-age"
                label="Độ tuổi"
                value={age}
                min={14}
                max={80}
                step={1}
                unit=" tuổi"
                onChange={setAge}
              />

              <JellySlider
                id="calc-height"
                label="Chiều cao"
                value={height}
                min={130}
                max={220}
                step={1}
                unit=" cm"
                onChange={setHeight}
              />

              <JellySlider
                id="calc-weight"
                label="Cân nặng"
                value={weight}
                min={35}
                max={180}
                step={0.5}
                unit=" kg"
                onChange={setWeight}
              />
            </div>

            <div>
              <label
                htmlFor="calc-activity"
                className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]"
              >
                Tần suất tập luyện
              </label>
              <CustomSelect
                id="calc-activity"
                ariaLabel="Tần suất tập luyện"
                value={String(activity)}
                onChange={(val) => setActivity(Number(val))}
                options={ACTIVITY_OPTIONS.map((opt) => ({
                  value: String(opt.value),
                  label: opt.label,
                }))}
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-[#9CA3AF]">
                Mục tiêu hình thể
              </span>
              <SegmentedControl<"cut" | "maintain" | "bulk">
                layoutId="calc-goal-pill"
                value={goal}
                onChange={setGoal}
                className="w-full justify-between [&>button]:flex-1"
                options={[
                  { value: "cut", label: "Giảm mỡ" },
                  { value: "maintain", label: "Giữ cân" },
                  { value: "bulk", label: "Tăng cơ" },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Right: Visual Macro Chart + Odometer Readouts + Recommended Package */}
        <section
          aria-label="Kết quả phân tích dinh dưỡng"
          className="space-y-6 lg:col-span-7"
        >
          <div className="rounded-2xl border border-white/10 bg-[#141615] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF]">
                  BMR:{" "}
                  <OdometerCounter
                    value={result.bmr}
                    trigger="mount"
                    className="text-white"
                  />{" "}
                  kcal · TDEE duy trì:{" "}
                  <OdometerCounter
                    value={result.tdee}
                    trigger="mount"
                    className="text-white"
                  />{" "}
                  kcal
                </p>
                <h2 className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-white">
                  <Flame
                    className="h-5 w-5 text-[#D1D5DB]"
                    aria-hidden="true"
                  />
                  <span>PHÂN BỔ MACRO KHUYẾN NGHỊ</span>
                </h2>
              </div>
              <div className="rounded-xl border border-white/15 bg-[#0D0F0E] px-4 py-2 text-right">
                <p className="text-[11px] font-bold text-[#9CA3AF] uppercase">
                  Calo mục tiêu
                </p>
                <p className="font-display text-3xl font-extrabold text-white">
                  <OdometerCounter
                    value={result.targetCalories}
                    suffix=" kcal"
                    trigger="mount"
                  />
                </p>
              </div>
            </div>

            {/* Visual SVG Donut Chart + Breakdown Bars */}
            <div className="mt-6 grid items-center gap-8 sm:grid-cols-12">
              <div className="flex justify-center sm:col-span-5">
                <div className="relative h-48 w-48">
                  <svg
                    viewBox="0 0 200 200"
                    className="h-full w-full -rotate-90"
                    role="img"
                    aria-label={`Biểu đồ tỷ lệ Macro: Protein ${result.proteinPct}%, Carb ${result.carbPct}%, Fat ${result.fatPct}%`}
                  >
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="none"
                      stroke="#222836"
                      strokeWidth="22"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="22"
                      strokeDasharray={`${proteinLen} ${circumference}`}
                      strokeDashoffset={0}
                      className="transition-all duration-300"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="none"
                      stroke="#D4AF37"
                      strokeWidth="22"
                      strokeDasharray={`${carbLen} ${circumference}`}
                      strokeDashoffset={-proteinLen}
                      className="transition-all duration-300"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="none"
                      stroke="#F97316"
                      strokeWidth="22"
                      strokeDasharray={`${fatLen} ${circumference}`}
                      strokeDashoffset={-(proteinLen + carbLen)}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-bold text-[#9CA3AF] uppercase">
                      Mỗi ngày
                    </span>
                    <span className="font-display text-3xl font-extrabold text-white">
                      <OdometerCounter
                        value={result.targetCalories}
                        trigger="mount"
                      />
                    </span>
                    <span className="text-xs font-semibold text-white">
                      KCAL
                    </span>
                  </div>
                </div>
              </div>

              {/* Legend & Progress Bars */}
              <div className="space-y-4 sm:col-span-7">
                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-[#D1D5DB]">
                      Protein (Đạm)
                    </span>
                    <span className="font-bold text-white">
                      <OdometerCounter
                        value={result.proteinGrams}
                        suffix="g"
                        trigger="mount"
                      />{" "}
                      <span className="text-xs font-normal text-[#9CA3AF]">
                        ({result.proteinKcal} kcal · {result.proteinPct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#0D0F0E]">
                    <div
                      className="h-full rounded-full bg-emerald-400/80 transition-all duration-300"
                      style={{ width: `${result.proteinPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-white">
                      Carbohydrate (Tinh bột)
                    </span>
                    <span className="font-bold text-white">
                      <OdometerCounter
                        value={result.carbGrams}
                        suffix="g"
                        trigger="mount"
                      />{" "}
                      <span className="text-xs font-normal text-[#9CA3AF]">
                        ({result.carbKcal} kcal · {result.carbPct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#0D0F0E]">
                    <div
                      className="h-full rounded-full bg-amber-300 transition-all duration-300"
                      style={{ width: `${result.carbPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-[#D1D5DB]">
                      Fat (Chất béo tốt)
                    </span>
                    <span className="font-bold text-white">
                      <OdometerCounter
                        value={result.fatGrams}
                        suffix="g"
                        trigger="mount"
                      />{" "}
                      <span className="text-xs font-normal text-[#9CA3AF]">
                        ({result.fatKcal} kcal · {result.fatPct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#0D0F0E]">
                    <div
                      className="h-full rounded-full bg-orange-400/85 transition-all duration-300"
                      style={{ width: `${result.fatPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coaching Package Recommendation */}
          {recommendedPkg && (
            <div className="rounded-2xl border border-white/25 bg-[#141615] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0D0F0E]">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    GỢI Ý GÓI COACHING PHÙ HỢP NHẤT
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {recommendedPkg.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#9CA3AF]">
                    {recommendedPkg.subtitle}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-3xl font-extrabold text-white">
                    <OdometerCounter
                      value={recommendedPkg.price}
                      format="vnd"
                      suffix="₫"
                      trigger="mount"
                    />
                  </p>
                  <p className="text-xs text-[#9CA3AF]">
                    Lộ trình {recommendedPkg.durationWeeks} tuần
                  </p>
                </div>
              </div>

              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {recommendedPkg.features.slice(0, 4).map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-[#9CA3AF]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#D1D5DB]"
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <MagneticWrapper strength={0.2} className="mt-5 w-full">
                <button
                  type="button"
                  onClick={() => openCoachingModal(recommendedPkg)}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
                >
                  <span>
                    Đăng ký gói này theo chỉ số {result.targetCalories} kcal
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </MagneticWrapper>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
