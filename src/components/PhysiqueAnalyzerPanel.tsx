"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  ShieldAlert,
  ShieldCheck,
  ScanLine,
  Sparkles,
  CheckCircle2,
  Target,
  Dumbbell,
  Utensils,
  RotateCcw,
  ArrowRight,
  AlertTriangle,
  Lock,
  Calculator,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import type { PhysiqueAnalyzeResponse } from "@/types/physique";
import {
  OdometerCounter,
  SPRING_BOUNCY,
  SPRING_GENTLE,
  SPRING_SNAPPY,
  useTactileMotion,
} from "@/components/motion";

const GOAL_OPTIONS = [
  { value: "", label: "AI tự đề xuất giai đoạn" },
  { value: "Giảm mỡ - Siết cơ (Cutting)", label: "Giảm mỡ - Siết cơ (Cutting)" },
  { value: "Tăng cơ sạch (Lean Bulk)", label: "Tăng cơ sạch (Lean Bulk)" },
  { value: "Tái cấu trúc cơ thể (Recomp)", label: "Tái cấu trúc (Recomp)" },
  { value: "Chuẩn bị thi đấu (Contest Prep)", label: "Thi đấu (Contest Prep)" },
];

export interface PhysiqueAnalyzerPanelProps {
  onCloseWidget: () => void;
}

export function PhysiqueAnalyzerPanel({
  onCloseWidget,
}: PhysiqueAnalyzerPanelProps) {
  const { coachingPackages, openCoachingModal, setTdeeOpen, showToast } = useApp();
  const { reduced } = useTactileMotion();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [gender, setGender] = useState<"male" | "female">("male");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [goal, setGoal] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PhysiqueAnalyzeResponse | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    setResult(null);

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/avif",
    ];
    if (!validTypes.includes(file.type)) {
      setErrorMsg("Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Dung lượng ảnh vượt quá 8MB. Vui lòng chọn ảnh nhẹ hơn.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("gender", gender);
      if (heightCm.trim()) formData.append("heightCm", heightCm.trim());
      if (weightKg.trim()) formData.append("weightKg", weightKg.trim());
      if (goal.trim()) formData.append("goal", goal.trim());

      const res = await fetch("/api/physique-analyze", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const data = (await res.json()) as PhysiqueAnalyzeResponse & {
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Không thể phân tích ảnh lúc này.");
        return;
      }

      setResult(data);

      if (data.status === "rejected_nsfw") {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        showToast("Hệ thống an toàn AI đã từ chối hình ảnh không phù hợp (18+).");
      } else if (data.status === "approved") {
        showToast("Hoàn tất phân tích hình thể AI!");
      }

      requestAnimationFrame(() => {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      });
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      setErrorMsg(
        isTimeout
          ? "AI mất quá nhiều thời gian phản hồi. Vui lòng thử lại sau vài giây."
          : "Lỗi kết nối máy chủ AI. Vui lòng thử lại."
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const handleOpenMatchedCoaching = () => {
    const slug = result?.report?.recommendedPackageSlug;
    const matched = slug
      ? coachingPackages.find((p) => p.slug === slug) ?? null
      : null;
    onCloseWidget();
    openCoachingModal(matched);
  };

  const bfGaugePct = result?.report
    ? Math.max(4, Math.min(96, ((result.report.bodyFatMidpoint - 6) / 29) * 100))
    : 35;

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5"
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
        className="sr-only"
        aria-label="Chọn ảnh hình thể để AI phân tích"
      />

      {/* Safety & Privacy Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0D0F0E] px-3 py-2 text-[10px] text-[#D1D5DB]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <span>Bộ lọc an toàn 18+ / NSFW đang bật</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[#9CA3AF]">
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>Không lưu ảnh</span>
        </span>
      </div>

      <AnimatePresence mode="wait">
        {/* RESULT: REJECTED 18+ / NSFW */}
        {result?.status === "rejected_nsfw" && (
          <motion.div
            key="panel-nsfw"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SPRING_SNAPPY}
            role="alert"
            className="space-y-3 rounded-xl border border-rose-500/45 bg-rose-950/25 p-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="inline-block rounded-full border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-rose-300 uppercase">
                  Đã chặn nội dung 18+
                </span>
                <h3 className="mt-1 text-sm font-extrabold text-white">
                  {result.title}
                </h3>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#E5E7EB]">
              {result.reason}
            </p>

            {result.guidelines && result.guidelines.length > 0 && (
              <ul className="space-y-1.5 border-t border-rose-500/20 pt-2.5 text-[11px] text-[#D1D5DB]">
                {result.guidelines.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <ShieldCheck
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white"
                      aria-hidden="true"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() => {
                handleReset();
                fileInputRef.current?.click();
              }}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#0D0F0E] hover:bg-[#E5E7EB]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tải lên ảnh tập gym hợp lệ khác</span>
            </button>
          </motion.div>
        )}

        {/* RESULT: REJECTED NON-HUMAN / LOW QUALITY */}
        {(result?.status === "rejected_non_human" ||
          result?.status === "rejected_low_quality") && (
          <motion.div
            key="panel-non-human"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SPRING_SNAPPY}
            className="space-y-3 rounded-xl border border-white/20 bg-[#0D0F0E] p-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  {result.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D1D5DB]">
                  {result.reason}
                </p>
              </div>
            </div>

            {result.guidelines && result.guidelines.length > 0 && (
              <ul className="space-y-1 border-t border-white/10 pt-2.5 text-[11px] text-[#9CA3AF]">
                {result.guidelines.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() => {
                handleReset();
                fileInputRef.current?.click();
              }}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#0D0F0E] hover:bg-[#E5E7EB]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chọn lại ảnh khác</span>
            </button>
          </motion.div>
        )}

        {/* RESULT: APPROVED FULL PHYSIQUE REPORT */}
        {result?.status === "approved" && result.report && (
          <motion.div
            key="panel-approved"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SPRING_GENTLE}
            className="space-y-3.5"
          >
            {/* Top Score & Body Fat Gauge */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3">
                <p className="text-[9px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                  Chỉ số Hình thể
                </p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">
                    <OdometerCounter
                      value={result.report.overallScore}
                      trigger="mount"
                    />
                  </span>
                  <span className="font-numeric text-xs text-[#9CA3AF]">
                    / 100
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3">
                <p className="text-[9px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                  Ước lượng Body Fat
                </p>
                <p className="font-numeric mt-1.5 text-lg font-extrabold text-white">
                  {result.report.estimatedBodyFat}
                </p>
                <div className="relative mt-2 h-1.5 w-full rounded-full bg-gradient-to-r from-emerald-400/80 via-white/80 to-zinc-500">
                  <motion.span
                    initial={{ left: "10%" }}
                    animate={{ left: `${bfGaugePct}%` }}
                    transition={SPRING_BOUNCY}
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0D0F0E] bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                  />
                </div>
              </div>
            </div>

            {/* Frame & Coach AI Summary */}
            <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3.5">
              <p className="text-xs font-bold text-white">
                {result.report.frameType}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#D1D5DB]">
                {result.report.summary}
              </p>
            </div>

            {/* 6 Muscle Groups */}
            {result.report.muscleGroups.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                  Đánh giá 6 nhóm cơ &amp; tỷ lệ
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {result.report.muscleGroups.map((group, idx) => (
                    <div
                      key={`${group.name}-${idx}`}
                      className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-white">
                          {group.name}
                        </span>
                        <span className="font-numeric text-[11px] font-bold text-white">
                          {group.score}/10
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${group.score * 10}%` }}
                          transition={{
                            duration: 0.6,
                            delay: idx * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full bg-white"
                        />
                      </div>
                      <p className="mt-1.5 text-[10px] leading-relaxed text-[#9CA3AF]">
                        <span className="font-semibold text-[#D1D5DB]">
                          [{group.level}]
                        </span>{" "}
                        {group.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Priorities */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-white uppercase">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Điểm mạnh</span>
                </p>
                <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[#D1D5DB]">
                  {result.report.strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-white uppercase">
                  <Target className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  <span>Cần ưu tiên</span>
                </p>
                <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[#D1D5DB]">
                  {result.report.priorities.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommended Phase + Nutrition & Hypertrophy */}
            <div className="space-y-2.5 rounded-xl border border-white/20 bg-[#0D0F0E] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                  Lộ trình khuyến nghị
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#0D0F0E] uppercase">
                  {result.report.recommendedPhase}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#D1D5DB]">
                {result.report.recommendedReason}
              </p>

              <div className="space-y-2 border-t border-white/10 pt-2.5">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-white uppercase">
                    <Utensils className="h-3 w-3" aria-hidden="true" />
                    <span>Dinh dưỡng</span>
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">
                    {result.report.nutritionGuidance}
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-white uppercase">
                    <Dumbbell className="h-3 w-3" aria-hidden="true" />
                    <span>Trọng tâm Hypertrophy</span>
                  </p>
                  <ul className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-[#9CA3AF]">
                    {result.report.trainingFocus.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleOpenMatchedCoaching}
                  className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
                >
                  <span>Đăng ký Coaching 1-1</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCloseWidget();
                    setTdeeOpen(true);
                  }}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full border border-white/20 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>TDEE</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <p className="text-[10px] text-[#6B7280]">
                * Kết quả AI chỉ mang tính tham khảo trực quan.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-semibold text-white underline underline-offset-2 hover:opacity-80"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Quét ảnh khác</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* DEFAULT UPLOAD VIEW (when no final result yet) */}
        {!result && (
          <motion.div
            key="panel-upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {/* Dropzone / Image Preview */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilePick(e.dataTransfer.files?.[0] ?? null);
              }}
              onClick={() => {
                if (!previewUrl && !isAnalyzing) fileInputRef.current?.click();
              }}
              role={previewUrl ? undefined : "button"}
              tabIndex={previewUrl ? undefined : 0}
              onKeyDown={(e) => {
                if (!previewUrl && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`relative flex min-h-[190px] flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
                isDragging
                  ? "border-white bg-white/10"
                  : previewUrl
                  ? "border-white/20 bg-[#0D0F0E]"
                  : "cursor-pointer border-white/15 bg-[#0D0F0E] hover:border-white/40"
              }`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Ảnh xem trước chờ AI phân tích hình thể"
                    className="max-h-[220px] w-full object-contain"
                  />

                  {isAnalyzing && !reduced && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-black/40"
                    >
                      <motion.div
                        initial={{ top: "0%" }}
                        animate={{ top: ["0%", "95%", "0%"] }}
                        transition={{
                          duration: 1.9,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_20px_rgba(255,255,255,0.95)]"
                      />
                      <div className="absolute inset-x-0 bottom-2.5 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0D0F0E]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          <Sparkles
                            className="h-3 w-3 animate-pulse"
                            aria-hidden="true"
                          />
                          <span>Đang kiểm duyệt 18+ &amp; phân tích body...</span>
                        </span>
                      </div>
                    </div>
                  )}

                  {!isAnalyzing && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReset();
                      }}
                      aria-label="Xóa ảnh đã chọn"
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/75 text-white hover:bg-white hover:text-[#0D0F0E]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center px-5 py-6 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-xs font-bold text-white">
                    Tải lên hoặc kéo thả ảnh hình thể của bạn
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">
                    JPG, PNG, WebP (≤ 8MB). Tự động chặn ảnh 18+/nhạy cảm và chỉ
                    phân tích ảnh tập gym / hình thể lịch sự.
                  </p>
                  <span className="mt-3 inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[11px] font-semibold text-white">
                    Chọn ảnh từ máy
                  </span>
                </div>
              )}
            </div>

            {/* Compact Optional Body Specs */}
            <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0D0F0E] p-3">
              <p className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">
                Thông số bổ sung (tùy chọn)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] text-[#9CA3AF]">
                    Giới tính
                  </label>
                  <div className="grid grid-cols-2 gap-0.5 rounded-lg border border-white/10 bg-[#141615] p-0.5">
                    {(["male", "female"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`min-h-[30px] cursor-pointer rounded-md text-[11px] font-semibold transition-colors ${
                          gender === g
                            ? "bg-white text-[#0D0F0E]"
                            : "text-[#9CA3AF] hover:text-white"
                        }`}
                      >
                        {g === "male" ? "Nam" : "Nữ"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="widget-ai-height"
                    className="mb-1 block text-[10px] text-[#9CA3AF]"
                  >
                    Cao (cm)
                  </label>
                  <input
                    id="widget-ai-height"
                    type="number"
                    min={120}
                    max={230}
                    placeholder="172"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="font-numeric min-h-[34px] w-full rounded-lg border border-white/10 bg-[#141615] px-2 text-xs text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="widget-ai-weight"
                    className="mb-1 block text-[10px] text-[#9CA3AF]"
                  >
                    Nặng (kg)
                  </label>
                  <input
                    id="widget-ai-weight"
                    type="number"
                    min={35}
                    max={200}
                    placeholder="70"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="font-numeric min-h-[34px] w-full rounded-lg border border-white/10 bg-[#141615] px-2 text-xs text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="widget-ai-goal"
                  className="mb-1 block text-[10px] text-[#9CA3AF]"
                >
                  Mục tiêu
                </label>
                <select
                  id="widget-ai-goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="min-h-[34px] w-full cursor-pointer rounded-lg border border-white/10 bg-[#141615] px-2.5 text-xs text-white focus:border-white/40 focus:outline-none"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-[#141615] text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
              >
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={!selectedFile || isAnalyzing}
              onClick={handleAnalyze}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isAnalyzing ? (
                <>
                  <ScanLine className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang phân tích hình thể...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Phân tích hình thể bằng AI</span>
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
