"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Truck,
  CheckCircle2,
  QrCode,
  ShoppingBag,
  ShieldCheck,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatVND } from "@/lib/format";
import { Footer } from "@/components/home/Footer";

interface CreatedOrder {
  orderCode: string;
  totalAmount: number;
  paymentMethod: "COD" | "VIETQR";
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  vietqrInfo: {
    bankId: string;
    accountNo: string;
    accountName: string;
    amount: number;
    transferContent: string;
  } | null;
}

export default function CheckoutPage() {
  const {
    user,
    cart,
    subtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useApp();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"VIETQR" | "COD">(
    "VIETQR"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((p) => p || user.fullName);
      setCustomerPhone((p) => p || user.phone || "");
      setCustomerEmail((p) => p || user.email);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail || undefined,
          shippingAddress,
          note: note || undefined,
          paymentMethod,
          items: cart.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Không thể tạo đơn hàng.");
        return;
      }

      setCreatedOrder({
        orderCode: json.data.order.orderCode,
        totalAmount: json.data.order.totalAmount,
        paymentMethod: json.data.order.paymentMethod,
        customerName: json.data.order.customerName,
        customerPhone: json.data.order.customerPhone,
        shippingAddress: json.data.order.shippingAddress,
        vietqrInfo: json.data.vietqrInfo,
      });
      clearCart();
      showToast("Đơn hàng đã được lưu vào hệ thống!");
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F0E]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/store"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại Cửa hàng Supplements</span>
        </Link>

        <h1 className="mt-2 font-display text-4xl font-extrabold text-white uppercase sm:text-5xl">
          THANH TOÁN <span className="text-white">ĐƠN HÀNG</span>
        </h1>

        {createdOrder ? (
          <div className="mt-8 grid gap-8 rounded-xl border border-[#22C55E]/40 bg-[#141615] p-6 lg:grid-cols-12 lg:p-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 text-[#D1D5DB]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                <h2 className="font-display text-3xl font-extrabold">
                  ĐẶT HÀNG THÀNH CÔNG!
                </h2>
              </div>
              <p className="mt-3 text-sm text-[#9CA3AF]">
                Cảm ơn bạn đã tin tưởng JELYOS COACHING. Đơn hàng của bạn đã
                được ghi nhận vào hệ thống và tồn kho đã được giữ.
              </p>

              <dl className="mt-6 space-y-2.5 rounded-xl border border-white/10 bg-[#0D0F0E] p-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#9CA3AF]">Mã đơn hàng</dt>
                  <dd className="font-bold text-white">
                    {createdOrder.orderCode}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9CA3AF]">Người nhận</dt>
                  <dd className="font-semibold text-white">
                    {createdOrder.customerName} · {createdOrder.customerPhone}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-[#9CA3AF]">Địa chỉ</dt>
                  <dd className="text-right text-white">
                    {createdOrder.shippingAddress}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5">
                  <dt className="text-[#9CA3AF]">Tổng thanh toán</dt>
                  <dd className="tabular-nums font-display text-2xl font-extrabold text-white">
                    {formatVND(createdOrder.totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/store"
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-5 text-sm font-bold hover:bg-[#E5E7EB]"
                >
                  Tiếp tục mua Supplements
                </Link>
                <Link
                  href="/dashboard"
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#0D0F0E] px-5 text-sm font-semibold text-white hover:border-white/40"
                >
                  Theo dõi đơn hàng
                </Link>
              </div>
            </div>

            {createdOrder.vietqrInfo && (
              <div className="rounded-xl border border-white/25 bg-[#0D0F0E] p-5 text-center lg:col-span-5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>QUÉT MÃ VIETQR NGÂN HÀNG</span>
                </div>

                <div className="mx-auto mt-4 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#141615] p-2">
                  <img
                    src={`https://img.vietqr.io/image/${createdOrder.vietqrInfo.bankId}-${createdOrder.vietqrInfo.accountNo}-compact2.png?amount=${createdOrder.vietqrInfo.amount}&addInfo=${encodeURIComponent(createdOrder.vietqrInfo.transferContent)}&accountName=${encodeURIComponent(createdOrder.vietqrInfo.accountName)}`}
                    alt={`Mã QR chuyển khoản VietQR đơn hàng ${createdOrder.orderCode}`}
                    className="h-auto w-full object-contain"
                  />
                </div>

                <div className="mt-4 space-y-1 text-left text-xs text-[#9CA3AF]">
                  <p>
                    Ngân hàng:{" "}
                    <strong className="text-white">MB Bank</strong>
                  </p>
                  <p>
                    Số tài khoản:{" "}
                    <strong className="tabular-nums text-white">
                      {createdOrder.vietqrInfo.accountNo}
                    </strong>
                  </p>
                  <p>
                    Chủ tài khoản:{" "}
                    <strong className="text-white">
                      {createdOrder.vietqrInfo.accountName}
                    </strong>
                  </p>
                  <p>
                    Nội dung chuyển khoản:{" "}
                    <strong className="text-white">
                      {createdOrder.vietqrInfo.transferContent}
                    </strong>
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#141615] p-12 text-center">
            <ShoppingBag
              className="mx-auto h-12 w-12 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              Giỏ hàng của bạn đang trống
            </h2>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Hãy chọn Whey, Creatine hoặc Pre-Workout trước khi tiến hành thanh
              toán.
            </p>
            <Link
              href="/store"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-6 text-sm font-bold"
            >
              Khám phá Cửa hàng
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left: Shipping & Payment Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-xl border border-white/10 bg-[#141615] p-6 lg:col-span-7"
            >
              <h2 className="font-display text-2xl font-bold text-white">
                1. THÔNG TIN GIAO HÀNG
              </h2>

              {error && (
                <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#EF4444]">
                  {error}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]">
                    Họ và tên người nhận *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]">
                    Số điện thoại (Zalo) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0909xxxxxx"
                    className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]">
                  Email nhận hóa đơn
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]">
                  Địa chỉ giao hàng chi tiết *
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#9CA3AF]">
                  Ghi chú đơn hàng
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Giao giờ hành chính, gọi trước khi giao..."
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3.5 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  2. PHƯƠNG THỨC THANH TOÁN
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("VIETQR")}
                    className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      paymentMethod === "VIETQR"
                        ? "border-white/40 bg-white/10"
                        : "border-white/10 bg-[#0D0F0E]"
                    }`}
                  >
                    <CreditCard
                      className="h-5 w-5 shrink-0 text-white"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        Chuyển khoản VietQR
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        Hiển thị mã QR ngay sau khi đặt
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      paymentMethod === "COD"
                        ? "border-white/40 bg-white/10"
                        : "border-white/10 bg-[#0D0F0E]"
                    }`}
                  >
                    <Truck
                      className="h-5 w-5 shrink-0 text-[#D1D5DB]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        Thanh toán COD
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        Kiểm tra hàng rồi thanh toán
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-6 text-base font-bold transition-colors hover:bg-[#E5E7EB] disabled:opacity-60"
              >
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Đang xử lý đơn hàng..."
                    : `Xác nhận đặt hàng (${formatVND(subtotal)})`}
                </span>
              </button>
            </form>

            {/* Right: Order Summary */}
            <aside className="rounded-xl border border-white/10 bg-[#141615] p-6 lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-white">
                ĐƠN HÀNG CỦA BẠN
              </h2>

              <ul className="mt-4 divide-y divide-[#262D3D]">
                {cart.map((item) => (
                  <li key={item.variantId} className="flex gap-3 py-4">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-16 w-16 shrink-0 rounded-lg border border-white/10 bg-[#0D0F0E] object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between gap-2">
                        <p className="text-sm font-bold text-white">
                          {item.productName}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`Xóa ${item.productName}`}
                          className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex cursor-pointer items-center justify-center text-[#9CA3AF] hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-[#9CA3AF]">
                        {item.variantLabel}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.variantId,
                                item.quantity - 1
                              )
                            }
                            aria-label="Giảm"
                            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#0D0F0E]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="tabular-nums w-8 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.variantId,
                                item.quantity + 1
                              )
                            }
                            aria-label="Tăng"
                            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#0D0F0E]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="tabular-nums font-bold text-white">
                          {formatVND(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-[#9CA3AF]">
                  <span>Tạm tính</span>
                  <span className="tabular-nums">{formatVND(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#9CA3AF]">
                  <span>Phí vận chuyển</span>
                  <span className="font-semibold text-[#D1D5DB]">Miễn phí</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="font-semibold text-white">
                    Tổng cộng
                  </span>
                  <span className="tabular-nums font-display text-3xl font-extrabold text-white">
                    {formatVND(subtotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
