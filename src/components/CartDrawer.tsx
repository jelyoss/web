"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CreditCard,
  Truck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatVND } from "@/lib/format";

interface OrderResult {
  orderCode: string;
  totalAmount: number;
  paymentMethod: "COD" | "VIETQR";
  vietqrInfo: {
    bankId: string;
    accountNo: string;
    accountName: string;
    amount: number;
    transferContent: string;
  } | null;
}

export function CartDrawer() {
  const {
    user,
    cart,
    subtotal,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useApp();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "VIETQR">("VIETQR");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  if (!isCartOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: user?.email,
          shippingAddress,
          paymentMethod,
          items: cart.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Không thể đặt hàng.");
        return;
      }

      setOrderResult({
        orderCode: json.data.order.orderCode,
        totalAmount: json.data.order.totalAmount,
        paymentMethod: json.data.order.paymentMethod,
        vietqrInfo: json.data.vietqrInfo,
      });
      clearCart();
      showToast("Đặt hàng thành công!");
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeAndReset = () => {
    setCartOpen(false);
    setOrderResult(null);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng Supplements"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0D0F0E] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-white" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              GIỎ HÀNG SUPPLEMENTS
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Đóng giỏ hàng"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#141615] text-[#9CA3AF] transition-colors duration-200 hover:border-white/40 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {orderResult ? (
            <div className="rounded-xl border border-[#22C55E]/40 bg-[#141615] p-5">
              <div className="flex items-center gap-2.5 text-[#D1D5DB]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-2xl font-bold">
                  ĐẶT HÀNG THÀNH CÔNG
                </h3>
              </div>
              <p className="mt-2 text-sm text-[#9CA3AF]">
                Mã đơn hàng:{" "}
                <span className="font-bold text-white">
                  {orderResult.orderCode}
                </span>
              </p>
              <p className="mt-1 text-sm text-[#9CA3AF]">
                Tổng thanh toán:{" "}
                <span className="tabular-nums font-bold text-white">
                  {formatVND(orderResult.totalAmount)}
                </span>
              </p>

              {orderResult.vietqrInfo && (
                <div className="mt-4 rounded-xl border border-white/15 bg-[#1C1F1E] p-4 text-sm">
                  <p className="font-bold text-white">
                    Thông tin chuyển khoản VietQR
                  </p>
                  <ul className="mt-2 space-y-1 text-[#9CA3AF]">
                    <li>
                      Ngân hàng:{" "}
                      <strong className="text-white">
                        MB Bank ({orderResult.vietqrInfo.bankId})
                      </strong>
                    </li>
                    <li>
                      Số tài khoản:{" "}
                      <strong className="tabular-nums text-white">
                        {orderResult.vietqrInfo.accountNo}
                      </strong>
                    </li>
                    <li>
                      Chủ tài khoản:{" "}
                      <strong className="text-white">
                        {orderResult.vietqrInfo.accountName}
                      </strong>
                    </li>
                    <li>
                      Nội dung CK:{" "}
                      <strong className="text-white">
                        {orderResult.vietqrInfo.transferContent}
                      </strong>
                    </li>
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={closeAndReset}
                className="mt-5 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] font-bold  transition-colors duration-200 hover:bg-[#E5E7EB]"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-white/10 bg-[#141615] text-[#9CA3AF]">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-white">
                Giỏ hàng của bạn đang trống
              </p>
              <p className="mt-1 text-sm text-[#9CA3AF]">
                Chọn thêm Whey Protein, Creatine hoặc Pre-Workout để tối ưu kết
                quả tập luyện.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex gap-3 rounded-xl border border-white/10 bg-[#141615] p-3"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-20 w-20 shrink-0 rounded-lg border border-white/10 bg-[#0D0F0E] object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-white">
                            {item.productName}
                          </h4>
                          <p className="text-xs text-[#9CA3AF]">
                            {item.variantLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`Xóa ${item.productName}`}
                          className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 cursor-pointer items-center justify-center rounded-lg text-[#9CA3AF] transition-colors duration-200 hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="tabular-nums text-sm font-bold text-white">
                          {formatVND(item.unitPrice * item.quantity)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.variantId,
                                item.quantity - 1
                              )
                            }
                            aria-label="Giảm số lượng"
                            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#1C1F1E] text-white hover:border-white/40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="tabular-nums w-8 text-center text-sm font-bold text-white">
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
                            aria-label="Tăng số lượng"
                            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#1C1F1E] text-white hover:border-white/40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Quick Checkout Form */}
              <form
                onSubmit={handleCheckout}
                className="space-y-3 rounded-xl border border-white/10 bg-[#141615] p-4"
              >
                <h3 className="font-display text-lg font-bold tracking-wide text-white">
                  THÔNG TIN ĐẶT HÀNG NHANH
                </h3>

                {error && (
                  <p className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#EF4444]">
                    {error}
                  </p>
                )}

                <input
                  type="text"
                  required
                  placeholder="Họ và tên người nhận"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Số điện thoại (Zalo)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Địa chỉ giao hàng chi tiết"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("VIETQR")}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all duration-200 ${
                      paymentMethod === "VIETQR"
                        ? "border-white/40 bg-white/10 text-white"
                        : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF]"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>VietQR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all duration-200 ${
                      paymentMethod === "COD"
                        ? "border-white/40 bg-white/10 text-white"
                        : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF]"
                    }`}
                  >
                    <Truck className="h-4 w-4" aria-hidden="true" />
                    <span>COD Nhận hàng</span>
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-sm text-[#9CA3AF]">Tổng cộng</span>
                  <span className="tabular-nums font-display text-2xl font-extrabold text-white">
                    {formatVND(subtotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold transition-all duration-200 hover:bg-[#E5E7EB] disabled:opacity-60"
                >
                  {submitting ? "Đang xử lý đơn hàng..." : "Đặt hàng nhanh ngay"}
                </button>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0D0F0E] px-4 text-sm font-bold text-white transition-colors duration-200 hover:bg-white/10"
                >
                  <span>Mở trang Thanh toán &amp; VietQR</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
