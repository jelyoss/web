"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  ExternalLink,
  ClipboardList,
  Scale,
  ShoppingBag,
  Shield,
  CheckCircle2,
  Clock,
  Send,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatVND, goalLabel } from "@/lib/format";
import { Footer } from "@/components/home/Footer";

interface CheckinEntry {
  week: number;
  weight: number;
  waistCm?: number | null;
  date: string;
  note: string;
}

interface SubscriptionItem {
  id: string;
  status: "PENDING" | "ACTIVE" | "COMPLETED";
  startWeight: number | null;
  targetWeight: number | null;
  workoutPlanUrl: string | null;
  mealPlanNotes: string | null;
  clientNotes: string | null;
  weeklyCheckins: CheckinEntry[];
  createdAt: string;
  package: {
    id: string;
    title: string;
    durationWeeks: number;
    price: number;
  };
}

interface OrderRecord {
  id: string;
  orderCode: string;
  paymentMethod: "COD" | "VIETQR";
  paymentStatus: "UNPAID" | "PAID";
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
  }>;
}

function statusBadge(status: SubscriptionItem["status"]) {
  if (status === "ACTIVE") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/20/15 px-3 py-1 text-xs font-bold text-[#D1D5DB]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Đang Coaching
      </span>
    );
  }
  if (status === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
        Hoàn thành
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/20/15 px-3 py-1 text-xs font-bold text-[#D1D5DB]">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Chờ Coach duyệt
    </span>
  );
}

export default function DashboardPage() {
  const { user, authLoading, openAuthModal, showToast } = useApp();

  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Weekly Check-in state keyed by subscription id
  const [checkinWeights, setCheckinWeights] = useState<Record<string, string>>(
    {}
  );
  const [checkinWaists, setCheckinWaists] = useState<Record<string, string>>(
    {}
  );
  const [checkinNotes, setCheckinNotes] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [subRes, ordRes] = await Promise.all([
        fetch("/api/subscriptions", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
      ]);
      if (subRes.ok) {
        const subJson = await subRes.json();
        setSubscriptions(subJson?.data?.subscriptions ?? []);
      }
      if (ordRes.ok) {
        const ordJson = await ordRes.json();
        setOrders(ordJson?.data?.orders ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleCheckinSubmit = async (
    e: React.FormEvent,
    subscriptionId: string
  ) => {
    e.preventDefault();
    const weightVal = Number(checkinWeights[subscriptionId]);
    if (!Number.isFinite(weightVal) || weightVal <= 0) {
      showToast("Vui lòng nhập cân nặng hợp lệ.");
      return;
    }

    setSubmittingId(subscriptionId);
    try {
      const waistRaw = checkinWaists[subscriptionId];
      const res = await fetch(`/api/subscriptions/${subscriptionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newCheckin: {
            weight: weightVal,
            waistCm: waistRaw ? Number(waistRaw) : null,
            note: checkinNotes[subscriptionId] || "",
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "Không thể gửi check-in.");
        return;
      }

      setSubscriptions((prev) =>
        prev.map((s) =>
          s.id === subscriptionId ? json.data.subscription : s
        )
      );
      setCheckinWeights((p) => ({ ...p, [subscriptionId]: "" }));
      setCheckinWaists((p) => ({ ...p, [subscriptionId]: "" }));
      setCheckinNotes((p) => ({ ...p, [subscriptionId]: "" }));
      showToast("Đã gửi báo cáo Check-in tuần thành công!");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F0E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-white uppercase">
              JELYOS CLIENT PORTAL
            </span>
            <h1 className="mt-1 font-display text-4xl font-extrabold text-white uppercase sm:text-5xl">
              TRANG CÁ NHÂN <span className="text-white">HỌC VIÊN</span>
            </h1>
          </div>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-5 text-sm font-bold hover:bg-[#E5E7EB]"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Mở Trang Quản trị Admin</span>
            </Link>
          )}
        </div>

        {authLoading ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#141615] p-8 text-sm text-[#9CA3AF]">
            Đang kiểm tra phiên đăng nhập...
          </div>
        ) : !user ? (
          <div className="mt-8 rounded-xl border border-white/15 bg-[#141615] p-8 text-center">
            <UserIcon
              className="mx-auto h-12 w-12 text-white"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-3xl font-bold text-white">
              ĐĂNG NHẬP ĐỂ XEM GIÁO ÁN &amp; CHECK-IN
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#9CA3AF]">
              Đăng nhập bằng tài khoản học viên của bạn để theo dõi giáo án tập
              luyện, thực đơn dinh dưỡng và gửi chỉ số cân nặng hàng tuần.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="min-h-[44px] cursor-pointer rounded-xl bg-white text-[#0D0F0E] px-6 text-sm font-bold hover:bg-[#E5E7EB]"
              >
                Đăng nhập ngay
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="min-h-[44px] cursor-pointer rounded-xl border border-white/10 bg-[#0D0F0E] px-6 text-sm font-semibold text-white hover:border-white/40"
              >
                Tạo tài khoản mới
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {/* Profile Metrics Bar */}
            <div className="grid gap-4 rounded-xl border border-white/10 bg-[#141615] p-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF] uppercase">
                  Học viên
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {user.fullName}
                </p>
                <p className="text-xs text-[#9CA3AF]">{user.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF] uppercase">
                  Chiều cao / Cân nặng
                </p>
                <p className="tabular-nums mt-1 font-display text-2xl font-bold text-white">
                  {user.height ? `${user.height} cm` : "--"} ·{" "}
                  {user.weight ? `${user.weight} kg` : "--"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF] uppercase">
                  Mục tiêu chính
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#D1D5DB]">
                  {goalLabel(user.goal)}
                </p>
              </div>
              <div className="flex items-center sm:justify-end">
                <Link
                  href="/calculator"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/25 bg-[#0D0F0E] px-4 text-xs font-bold text-white hover:bg-white text-[#0D0F0E] hover:"
                >
                  Tính lại TDEE &amp; Macro
                </Link>
              </div>
            </div>

            {/* Coaching Subscriptions */}
            <section aria-label="Gói Coaching đã đăng ký">
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-white uppercase">
                  <Dumbbell
                    className="h-6 w-6 text-white"
                    aria-hidden="true"
                  />
                  <span>GÓI COACHING &amp; GIÁO ÁN CỦA BẠN</span>
                </h2>
                <Link
                  href="/#coaching"
                  className="min-h-[44px] inline-flex items-center text-sm font-semibold text-white hover:underline"
                >
                  + Đăng ký gói mới
                </Link>
              </div>

              {loadingData ? (
                <p className="mt-4 text-sm text-[#9CA3AF]">
                  Đang tải dữ liệu Coaching...
                </p>
              ) : subscriptions.length === 0 ? (
                <div className="mt-4 rounded-xl border border-white/10 bg-[#141615] p-8 text-center">
                  <p className="text-base font-semibold text-white">
                    Bạn chưa đăng ký gói Coaching nào.
                  </p>
                  <Link
                    href="/#coaching"
                    className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-white text-[#0D0F0E] px-5 text-sm font-bold"
                  >
                    Xem các gói Coaching 1-1
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-6">
                  {subscriptions.map((sub) => {
                    const checkins = Array.isArray(sub.weeklyCheckins)
                      ? sub.weeklyCheckins
                      : [];
                    return (
                      <article
                        key={sub.id}
                        className="rounded-xl border border-white/10 bg-[#141615] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              {statusBadge(sub.status)}
                              <span className="tabular-nums text-xs font-semibold text-[#9CA3AF]">
                                {sub.package.durationWeeks} Tuần ·{" "}
                                {formatVND(sub.package.price)}
                              </span>
                            </div>
                            <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                              {sub.package.title}
                            </h3>
                          </div>

                          <div className="flex gap-3">
                            <div className="rounded-xl border border-white/10 bg-[#0D0F0E] px-4 py-2 text-center">
                              <p className="text-[11px] text-[#9CA3AF]">
                                Bắt đầu
                              </p>
                              <p className="tabular-nums font-bold text-white">
                                {sub.startWeight ?? "--"} kg
                              </p>
                            </div>
                            <div className="rounded-xl border border-white/15 bg-[#0D0F0E] px-4 py-2 text-center">
                              <p className="text-[11px] text-[#9CA3AF]">
                                Mục tiêu
                              </p>
                              <p className="tabular-nums font-bold text-white">
                                {sub.targetWeight ?? "--"} kg
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Coach Assigned Workout + Meal Plan */}
                        <div className="mt-5 grid gap-5 lg:grid-cols-12">
                          <div className="space-y-4 lg:col-span-6">
                            <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                              <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-white uppercase">
                                <ClipboardList
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                Giáo án tập luyện được Coach giao
                              </p>
                              {sub.workoutPlanUrl ? (
                                <a
                                  href={sub.workoutPlanUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#D1D5DB] hover:underline"
                                >
                                  <span>{sub.workoutPlanUrl}</span>
                                  <ExternalLink
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : (
                                <p className="mt-2 text-sm text-[#9CA3AF]">
                                  Coach đang hoàn thiện giáo án cá nhân hóa cho
                                  bạn.
                                </p>
                              )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                              <p className="text-xs font-bold tracking-wider text-[#D1D5DB] uppercase">
                                Dinh dưỡng &amp; Macro chỉ định
                              </p>
                              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#9CA3AF]">
                                {sub.mealPlanNotes ||
                                  "Chưa có ghi chú thực đơn mới."}
                              </p>
                            </div>

                            {/* Check-in History */}
                            <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                              <p className="text-xs font-bold tracking-wider text-white uppercase">
                                Lịch sử Check-in ({checkins.length} tuần)
                              </p>
                              {checkins.length === 0 ? (
                                <p className="mt-2 text-xs text-[#9CA3AF]">
                                  Chưa có báo cáo check-in hàng tuần. Hãy gửi
                                  cân nặng đầu tiên của bạn bên phải.
                                </p>
                              ) : (
                                <ul className="mt-3 space-y-2.5">
                                  {checkins.map((c, idx) => (
                                    <li
                                      key={idx}
                                      className="rounded-lg border border-white/10 bg-[#141615] p-3 text-xs"
                                    >
                                      <div className="flex items-center justify-between font-bold">
                                        <span className="text-white">
                                          Tuần {c.week} ({c.date})
                                        </span>
                                        <span className="tabular-nums text-white">
                                          {c.weight} kg
                                          {c.waistCm
                                            ? ` · Eo ${c.waistCm} cm`
                                            : ""}
                                        </span>
                                      </div>
                                      {c.note && (
                                        <p className="mt-1 text-[#9CA3AF]">
                                          {c.note}
                                        </p>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>

                          {/* Weekly Check-in Submission Form */}
                          <form
                            onSubmit={(e) => handleCheckinSubmit(e, sub.id)}
                            className="flex flex-col justify-between rounded-xl border border-white/15 bg-[#0D0F0E] p-5 lg:col-span-6"
                          >
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Scale
                                  className="h-5 w-5 text-white"
                                  aria-hidden="true"
                                />
                                <h4 className="font-display text-xl font-bold text-white">
                                  GỬI CHECK-IN TUẦN MỚI
                                </h4>
                              </div>
                              <p className="text-xs text-[#9CA3AF]">
                                Cập nhật cân nặng buổi sáng (sau khi đi vệ sinh,
                                trước ăn) để Coach điều chỉnh Macro kịp thời.
                              </p>

                              <div className="grid grid-cols-2 gap-3 pt-1">
                                <div>
                                  <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                                    Cân nặng hiện tại (kg) *
                                  </label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    required
                                    placeholder="Ví dụ: 78.4"
                                    value={checkinWeights[sub.id] ?? ""}
                                    onChange={(e) =>
                                      setCheckinWeights((p) => ({
                                        ...p,
                                        [sub.id]: e.target.value,
                                      }))
                                    }
                                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                                    Vòng eo (cm - tùy chọn)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.5"
                                    placeholder="Ví dụ: 84"
                                    value={checkinWaists[sub.id] ?? ""}
                                    onChange={(e) =>
                                      setCheckinWaists((p) => ({
                                        ...p,
                                        [sub.id]: e.target.value,
                                      }))
                                    }
                                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-white/10 bg-[#141615] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                                  Ghi chú tiến độ tập luyện &amp; giấc ngủ
                                </label>
                                <textarea
                                  rows={3}
                                  required
                                  placeholder="Tập đủ buổi, mức tạ Squat tăng 5kg, ăn đúng Macro..."
                                  value={checkinNotes[sub.id] ?? ""}
                                  onChange={(e) =>
                                    setCheckinNotes((p) => ({
                                      ...p,
                                      [sub.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-xl border border-white/10 bg-[#141615] p-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={submittingId === sub.id}
                              className="mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold hover:bg-[#E5E7EB] disabled:opacity-60"
                            >
                              <Send className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {submittingId === sub.id
                                  ? "Đang gửi Check-in..."
                                  : "Gửi báo cáo Check-in tuần"}
                              </span>
                            </button>
                          </form>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Orders History */}
            <section aria-label="Lịch sử đơn hàng Supplements">
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-white uppercase">
                  <ShoppingBag
                    className="h-6 w-6 text-[#D1D5DB]"
                    aria-hidden="true"
                  />
                  <span>ĐƠN HÀNG SUPPLEMENTS CỦA BẠN</span>
                </h2>
                <Link
                  href="/store"
                  className="min-h-[44px] inline-flex items-center text-sm font-semibold text-white hover:underline"
                >
                  Mua thêm Supplements
                </Link>
              </div>

              {orders.length === 0 ? (
                <p className="mt-4 text-sm text-[#9CA3AF]">
                  Bạn chưa có đơn hàng nào.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-white/10 bg-[#141615] p-5"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-bold text-white">
                          {order.orderCode}
                        </span>
                        <span className="rounded-full bg-[#1C1F1E] px-3 py-1 text-xs font-bold text-white">
                          {order.status} · {order.paymentStatus}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-xs text-[#9CA3AF]">
                        {order.items.map((it) => (
                          <li key={it.id} className="flex justify-between">
                            <span>
                              {it.productName} ({it.variantLabel}) x
                              {it.quantity}
                            </span>
                            <span className="tabular-nums font-semibold">
                              {formatVND(it.unitPrice * it.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-xs text-[#9CA3AF]">
                          {order.paymentMethod}
                        </span>
                        <span className="tabular-nums font-display text-xl font-extrabold text-white">
                          {formatVND(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
