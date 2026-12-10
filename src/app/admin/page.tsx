"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  TrendingUp,
  Users,
  ShoppingBag,
  Package,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { formatVND } from "@/lib/format";
import { Footer } from "@/components/home/Footer";
import type { ProductDTO } from "@/types/domain";

interface AdminStats {
  totalRevenue: number;
  storeRevenue: number;
  coachingRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalSubscriptions: number;
  pendingSubscriptions: number;
  totalProducts: number;
}

interface AdminSubscription {
  id: string;
  status: "PENDING" | "ACTIVE" | "COMPLETED";
  startWeight: number | null;
  targetWeight: number | null;
  workoutPlanUrl: string | null;
  mealPlanNotes: string | null;
  clientNotes: string | null;
  weeklyCheckins: Array<{
    week: number;
    weight: number;
    waistCm?: number | null;
    date: string;
    note: string;
  }>;
  package: { id: string; title: string; price: number; durationWeeks: number };
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    goal: string;
  };
}

interface AdminOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: "COD" | "VIETQR";
  paymentStatus: "UNPAID" | "PAID";
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "DELIVERED" | "CANCELLED";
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

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export default function AdminPage() {
  const { user, authLoading, openAuthModal, showToast } = useApp();

  const [tab, setTab] = useState<"students" | "products" | "orders">(
    "students"
  );
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Editable states for coaching subscriptions
  const [subEdits, setSubEdits] = useState<
    Record<
      string,
      {
        status: "PENDING" | "ACTIVE" | "COMPLETED";
        workoutPlanUrl: string;
        mealPlanNotes: string;
      }
    >
  >({});

  // Editable states for variant stock & price
  const [variantStockEdits, setVariantStockEdits] = useState<
    Record<string, string>
  >({});
  const [variantPriceEdits, setVariantPriceEdits] = useState<
    Record<string, string>
  >({});

  // Editable states for orders
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      {
        status: AdminOrder["status"];
        paymentStatus: AdminOrder["paymentStatus"];
      }
    >
  >({});

  // New Product Form
  const [newProd, setNewProd] = useState({
    categoryId: "",
    name: "",
    slug: "",
    brand: "",
    subtitle: "",
    description: "",
    sku: "",
    flavor: "Chocolate",
    weight: "5lbs",
    originalPrice: "2100000",
    salePrice: "1850000",
    stock: "15",
  });

  const loadOverview = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      const data = json.data;
      setStats(data.stats);
      setSubscriptions(data.subscriptions);
      setOrders(data.orders);
      setProducts(data.products);
      setCategories(data.categories);

      if (data.categories.length > 0) {
        setNewProd((p) => ({
          ...p,
          categoryId: p.categoryId || data.categories[0].id,
        }));
      }

      const nextSubEdits: typeof subEdits = {};
      for (const s of data.subscriptions as AdminSubscription[]) {
        nextSubEdits[s.id] = {
          status: s.status,
          workoutPlanUrl: s.workoutPlanUrl ?? "",
          mealPlanNotes: s.mealPlanNotes ?? "",
        };
      }
      setSubEdits(nextSubEdits);

      const nextStockEdits: Record<string, string> = {};
      const nextPriceEdits: Record<string, string> = {};
      for (const prod of data.products as ProductDTO[]) {
        for (const v of prod.variants) {
          nextStockEdits[v.id] = String(v.stock);
          nextPriceEdits[v.id] = String(v.salePrice ?? v.originalPrice);
        }
      }
      setVariantStockEdits(nextStockEdits);
      setVariantPriceEdits(nextPriceEdits);

      const nextOrderEdits: typeof orderEdits = {};
      for (const o of data.orders as AdminOrder[]) {
        nextOrderEdits[o.id] = {
          status: o.status,
          paymentStatus: o.paymentStatus,
        };
      }
      setOrderEdits(nextOrderEdits);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSaveSubscription = async (subId: string) => {
    const edit = subEdits[subId];
    if (!edit) return;
    const res = await fetch(`/api/subscriptions/${subId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error || "Không thể cập nhật học viên.");
      return;
    }
    showToast("Đã cập nhật trạng thái & giáo án học viên!");
    loadOverview();
  };

  const handleSaveVariant = async (variantId: string) => {
    const stock = Number(variantStockEdits[variantId]);
    const salePrice = Number(variantPriceEdits[variantId]);
    const res = await fetch(`/api/admin/variants/${variantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock, salePrice }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error || "Lỗi cập nhật tồn kho.");
      return;
    }
    showToast("Đã cập nhật tồn kho & giá sản phẩm!");
    loadOverview();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const autoSlug =
      newProd.slug.trim() ||
      newProd.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: newProd.categoryId,
        name: newProd.name,
        slug: autoSlug,
        brand: newProd.brand,
        subtitle: newProd.subtitle,
        description: newProd.description || newProd.subtitle,
        imageUrl: "/images/products/whey-isolate.svg",
        isFeatured: true,
        variants: [
          {
            sku: newProd.sku || `SKU-${Date.now()}`,
            flavor: newProd.flavor,
            weight: newProd.weight,
            originalPrice: Number(newProd.originalPrice),
            salePrice: newProd.salePrice ? Number(newProd.salePrice) : null,
            stock: Number(newProd.stock),
            isDefault: true,
          },
        ],
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error || "Không thể thêm sản phẩm.");
      return;
    }
    showToast("Đã thêm sản phẩm mới vào cửa hàng!");
    setNewProd((p) => ({
      ...p,
      name: "",
      slug: "",
      brand: "",
      subtitle: "",
      description: "",
      sku: "",
    }));
    loadOverview();
  };

  const handleDeleteProduct = async (slug: string, name: string) => {
    const res = await fetch(`/api/products/${slug}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error || "Không thể xóa sản phẩm.");
      return;
    }
    showToast(`Đã xóa "${name}"`);
    loadOverview();
  };

  const handleSaveOrder = async (orderId: string) => {
    const edit = orderEdits[orderId];
    if (!edit) return;
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error || "Không thể cập nhật đơn hàng.");
      return;
    }
    showToast("Đã cập nhật trạng thái đơn hàng!");
    loadOverview();
  };

  return (
    <div className="min-h-screen bg-[#0D0F0E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wider text-white uppercase">
              JELYOS COACHING · COACH CONSOLE
            </span>
            <h1 className="mt-1 font-display text-4xl font-extrabold text-white uppercase sm:text-5xl">
              QUẢN TRỊ HỆ THỐNG <span className="text-white">ADMIN</span>
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="min-h-[44px] inline-flex items-center rounded-xl border border-white/10 bg-[#141615] px-4 text-sm font-semibold text-[#9CA3AF] hover:border-white/40"
          >
            Xem Trang Học viên
          </Link>
        </div>

        {authLoading ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#141615] p-8 text-sm text-[#9CA3AF]">
            Đang xác thực quyền Admin...
          </div>
        ) : !user || user.role !== "ADMIN" ? (
          <div className="mt-8 rounded-xl border border-[#EF4444]/40 bg-[#141615] p-8 text-center">
            <ShieldAlert
              className="mx-auto h-12 w-12 text-[#EF4444]"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-3xl font-bold text-white">
              KHU VỰC DÀNH RIÊNG CHO COACH / ADMIN
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#9CA3AF]">
              {user
                ? `Tài khoản hiện tại (${user.email}) có quyền CLIENT nên không thể truy cập trang quản trị.`
                : "Vui lòng đăng nhập bằng tài khoản Quản trị viên (ADMIN) để quản trị doanh thu, học viên và kho hàng."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="min-h-[44px] cursor-pointer rounded-xl bg-white text-[#0D0F0E] px-6 text-sm font-bold"
              >
                Đăng nhập Admin
              </button>
              <Link
                href="/"
                className="flex min-h-[44px] items-center rounded-xl border border-white/10 bg-[#0D0F0E] px-6 text-sm font-semibold text-white"
              >
                Về Trang chủ
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Revenue & Summary KPIs */}
            {stats && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-white/25 bg-[#141615] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase">
                      Tổng doanh thu
                    </span>
                    <TrendingUp
                      className="h-5 w-5 text-white"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="tabular-nums mt-3 font-display text-3xl font-extrabold text-white">
                    {formatVND(stats.totalRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Coaching + Supplements
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141615] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9CA3AF] uppercase">
                      Doanh thu Coaching
                    </span>
                    <Users
                      className="h-5 w-5 text-[#D1D5DB]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="tabular-nums mt-3 font-display text-3xl font-extrabold text-[#D1D5DB]">
                    {formatVND(stats.coachingRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {stats.totalSubscriptions} hồ sơ · {stats.pendingSubscriptions}{" "}
                    chờ duyệt
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141615] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9CA3AF] uppercase">
                      Doanh thu Cửa hàng
                    </span>
                    <ShoppingBag
                      className="h-5 w-5 text-[#D1D5DB]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="tabular-nums mt-3 font-display text-3xl font-extrabold text-[#D1D5DB]">
                    {formatVND(stats.storeRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {stats.totalOrders} đơn hàng · {stats.pendingOrders} chờ xử
                    lý
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141615] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9CA3AF] uppercase">
                      Danh mục sản phẩm
                    </span>
                    <Package
                      className="h-5 w-5 text-white"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="tabular-nums mt-3 font-display text-3xl font-extrabold text-white">
                    {stats.totalProducts} SP
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Đang kinh doanh trên Store
                  </p>
                </div>
              </div>
            )}

            {/* Admin Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
              <button
                type="button"
                onClick={() => setTab("students")}
                className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold transition-colors ${
                  tab === "students"
                    ? "bg-white text-[#0D0F0E] "
                    : "border border-white/10 bg-[#141615] text-[#9CA3AF] hover:border-white/40"
                }`}
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Học viên Coaching ({subscriptions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("products")}
                className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold transition-colors ${
                  tab === "products"
                    ? "bg-white text-[#0D0F0E] "
                    : "border border-white/10 bg-[#141615] text-[#9CA3AF] hover:border-white/40"
                }`}
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                <span>Sản phẩm &amp; Tồn kho ({products.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("orders")}
                className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold transition-colors ${
                  tab === "orders"
                    ? "bg-white text-[#0D0F0E] "
                    : "border border-white/10 bg-[#141615] text-[#9CA3AF] hover:border-white/40"
                }`}
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                <span>Đơn hàng Supplements ({orders.length})</span>
              </button>
            </div>

            {loading && !stats && (
              <p className="text-sm text-[#9CA3AF]">
                Đang tải dữ liệu quản trị...
              </p>
            )}

            {/* TAB 1: STUDENTS & COACHING */}
            {tab === "students" && (
              <div className="space-y-5">
                {subscriptions.map((sub) => {
                  const edit = subEdits[sub.id] ?? {
                    status: sub.status,
                    workoutPlanUrl: sub.workoutPlanUrl ?? "",
                    mealPlanNotes: sub.mealPlanNotes ?? "",
                  };
                  const checkins = Array.isArray(sub.weeklyCheckins)
                    ? sub.weeklyCheckins
                    : [];

                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-white/10 bg-[#141615] p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <h3 className="font-display text-2xl font-bold text-white">
                            {sub.user.fullName}{" "}
                            <span className="text-sm font-normal text-[#9CA3AF]">
                              ({sub.user.email} · {sub.user.phone || "Chưa có SĐT"})
                            </span>
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {sub.package.title} ·{" "}
                            <span className="tabular-nums">
                              {formatVND(sub.package.price)}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-[#9CA3AF]">
                            Bắt đầu: {sub.startWeight ?? "--"} kg → Mục tiêu:{" "}
                            {sub.targetWeight ?? "--"} kg
                            {sub.clientNotes ? ` · Ghi chú HV: ${sub.clientNotes}` : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <CustomSelect
                            ariaLabel={`Trạng thái gói của ${sub.user.fullName}`}
                            size="sm"
                            className="w-52"
                            value={edit.status}
                            onChange={(val) =>
                              setSubEdits((p) => ({
                                ...p,
                                [sub.id]: {
                                  ...edit,
                                  status: val as
                                    | "PENDING"
                                    | "ACTIVE"
                                    | "COMPLETED",
                                },
                              }))
                            }
                            options={[
                              { value: "PENDING", label: "PENDING (Chờ duyệt)" },
                              { value: "ACTIVE", label: "ACTIVE (Kích hoạt)" },
                              { value: "COMPLETED", label: "COMPLETED (Hoàn thành)" },
                            ]}
                          />

                          <button
                            type="button"
                            onClick={() => handleSaveSubscription(sub.id)}
                            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-white text-[#0D0F0E] px-4 text-xs font-bold hover:bg-[#E5E7EB]"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                            <span>Lưu hồ sơ</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 lg:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#9CA3AF]">
                            Link Giáo án tập luyện (Google Sheets / Notion / PDF)
                          </label>
                          <input
                            type="text"
                            value={edit.workoutPlanUrl}
                            onChange={(e) =>
                              setSubEdits((p) => ({
                                ...p,
                                [sub.id]: {
                                  ...edit,
                                  workoutPlanUrl: e.target.value,
                                },
                              }))
                            }
                            placeholder="https://jelyos.vn/plans/..."
                            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                          />

                          <label className="mb-1 mt-3 block text-xs font-semibold text-[#9CA3AF]">
                            Ghi chú thực đơn &amp; Macro chỉ định
                          </label>
                          <textarea
                            rows={3}
                            value={edit.mealPlanNotes}
                            onChange={(e) =>
                              setSubEdits((p) => ({
                                ...p,
                                [sub.id]: {
                                  ...edit,
                                  mealPlanNotes: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-white/10 bg-[#0D0F0E] p-3 text-sm text-white"
                          />
                        </div>

                        <div className="rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                          <p className="text-xs font-bold text-white uppercase">
                            Báo cáo Check-in từ học viên ({checkins.length})
                          </p>
                          {checkins.length === 0 ? (
                            <p className="mt-2 text-xs text-[#9CA3AF]">
                              Học viên chưa gửi báo cáo check-in tuần nào.
                            </p>
                          ) : (
                            <ul className="mt-2 max-h-44 space-y-2 overflow-y-auto pr-1">
                              {checkins.map((c, idx) => (
                                <li
                                  key={idx}
                                  className="rounded-lg border border-white/10 bg-[#141615] p-2.5 text-xs"
                                >
                                  <div className="flex justify-between font-bold">
                                    <span className="text-white">
                                      Tuần {c.week} · {c.date}
                                    </span>
                                    <span className="tabular-nums text-white">
                                      {c.weight}kg
                                      {c.waistCm ? ` · Eo ${c.waistCm}cm` : ""}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[#9CA3AF]">{c.note}</p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: PRODUCTS & STOCK */}
            {tab === "products" && (
              <div className="space-y-8">
                {/* Create Product Form */}
                <form
                  onSubmit={handleCreateProduct}
                  className="rounded-xl border border-white/15 bg-[#141615] p-6"
                >
                  <h3 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                    <Plus
                      className="h-5 w-5 text-white"
                      aria-hidden="true"
                    />
                    <span>THÊM SẢN PHẨM SUPPLEMENT MỚI</span>
                  </h3>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <CustomSelect
                      ariaLabel="Danh mục sản phẩm mới"
                      value={newProd.categoryId}
                      onChange={(val) =>
                        setNewProd((p) => ({
                          ...p,
                          categoryId: val,
                        }))
                      }
                      options={categories.map((c) => ({
                        value: c.id,
                        label: c.name,
                      }))}
                    />
                    <input
                      type="text"
                      required
                      placeholder="Tên sản phẩm (vd: MyProtein Impact Whey)"
                      value={newProd.name}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, name: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Thương hiệu (vd: MyProtein)"
                      value={newProd.brand}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, brand: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="Tóm tắt dinh dưỡng (vd: 21g Protein)"
                      value={newProd.subtitle}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, subtitle: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="SKU (vd: MP-CHOC-5LB)"
                      value={newProd.sku}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, sku: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Hương vị"
                      value={newProd.flavor}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, flavor: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Trọng lượng (vd: 5lbs)"
                      value={newProd.weight}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, weight: e.target.value }))
                      }
                      className="min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        required
                        placeholder="Giá bán"
                        value={newProd.salePrice}
                        onChange={(e) =>
                          setNewProd((p) => ({
                            ...p,
                            salePrice: e.target.value,
                          }))
                        }
                        className="tabular-nums min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                      />
                      <input
                        type="number"
                        required
                        placeholder="Tồn kho"
                        value={newProd.stock}
                        onChange={(e) =>
                          setNewProd((p) => ({ ...p, stock: e.target.value }))
                        }
                        className="tabular-nums min-h-[44px] rounded-xl border border-white/10 bg-[#0D0F0E] px-3 text-sm text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-5 text-sm font-bold hover:bg-[#E5E7EB]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Thêm sản phẩm vào Database</span>
                  </button>
                </form>

                {/* Existing Products & Variant Stock Editor */}
                <div className="space-y-4">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-xl border border-white/10 bg-[#141615] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div>
                          <span className="text-xs font-bold text-white uppercase">
                            {prod.category.name} · {prod.brand}
                          </span>
                          <h4 className="font-display text-2xl font-bold text-white">
                            {prod.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(prod.slug, prod.name)
                          }
                          className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EF4444]/40 bg-[#0D0F0E] px-3 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/15"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Xóa SP</span>
                        </button>
                      </div>

                      <div className="mt-3 space-y-2">
                        {prod.variants.map((v) => (
                          <div
                            key={v.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0D0F0E] p-3 text-xs"
                          >
                            <div className="min-w-[180px]">
                              <p className="font-bold text-white">
                                {v.flavor} · {v.weight}
                              </p>
                              <p className="text-[#9CA3AF]">SKU: {v.sku}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <label className="flex items-center gap-1.5 text-[#9CA3AF]">
                                <span>Giá bán:</span>
                                <input
                                  type="number"
                                  value={variantPriceEdits[v.id] ?? ""}
                                  onChange={(e) =>
                                    setVariantPriceEdits((p) => ({
                                      ...p,
                                      [v.id]: e.target.value,
                                    }))
                                  }
                                  className="tabular-nums min-h-[44px] w-28 rounded-lg border border-white/10 bg-[#141615] px-2 text-xs text-white"
                                />
                              </label>
                              <label className="flex items-center gap-1.5 text-[#9CA3AF]">
                                <span>Kho:</span>
                                <input
                                  type="number"
                                  value={variantStockEdits[v.id] ?? ""}
                                  onChange={(e) =>
                                    setVariantStockEdits((p) => ({
                                      ...p,
                                      [v.id]: e.target.value,
                                    }))
                                  }
                                  className="tabular-nums min-h-[44px] w-20 rounded-lg border border-white/10 bg-[#141615] px-2 text-xs text-white"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => handleSaveVariant(v.id)}
                                className="flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg bg-white text-[#0D0F0E] px-3 text-xs font-bold hover:bg-[#E5E7EB]"
                              >
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Lưu</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: ORDERS */}
            {tab === "orders" && (
              <div className="space-y-4">
                {orders.map((order) => {
                  const edit = orderEdits[order.id] ?? {
                    status: order.status,
                    paymentStatus: order.paymentStatus,
                  };
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-white/10 bg-[#141615] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-2xl font-extrabold text-white">
                              {order.orderCode}
                            </span>
                            <span className="rounded bg-[#1C1F1E] px-2 py-0.5 text-xs font-bold text-[#9CA3AF]">
                              {order.paymentMethod}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {order.customerName} · {order.customerPhone}
                          </p>
                          <p className="text-xs text-[#9CA3AF]">
                            {order.shippingAddress}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <CustomSelect
                            ariaLabel={`Trạng thái đơn ${order.orderCode}`}
                            size="sm"
                            className="w-36"
                            value={edit.status}
                            onChange={(val) =>
                              setOrderEdits((p) => ({
                                ...p,
                                [order.id]: {
                                  ...edit,
                                  status: val as AdminOrder["status"],
                                },
                              }))
                            }
                            options={[
                              { value: "PENDING", label: "PENDING" },
                              { value: "CONFIRMED", label: "CONFIRMED" },
                              { value: "SHIPPING", label: "SHIPPING" },
                              { value: "DELIVERED", label: "DELIVERED" },
                              { value: "CANCELLED", label: "CANCELLED" },
                            ]}
                          />

                          <CustomSelect
                            ariaLabel={`Thanh toán đơn ${order.orderCode}`}
                            size="sm"
                            className="w-28"
                            value={edit.paymentStatus}
                            onChange={(val) =>
                              setOrderEdits((p) => ({
                                ...p,
                                [order.id]: {
                                  ...edit,
                                  paymentStatus:
                                    val as AdminOrder["paymentStatus"],
                                },
                              }))
                            }
                            options={[
                              { value: "UNPAID", label: "UNPAID" },
                              { value: "PAID", label: "PAID" },
                            ]}
                          />

                          <button
                            type="button"
                            onClick={() => handleSaveOrder(order.id)}
                            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-white text-[#0D0F0E] px-4 text-xs font-bold hover:bg-[#E5E7EB]"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                            <span>Cập nhật</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                        <ul className="space-y-1 text-xs text-[#9CA3AF]">
                          {order.items.map((it) => (
                            <li key={it.id}>
                              • {it.productName} ({it.variantLabel}) x
                              {it.quantity} —{" "}
                              <strong className="tabular-nums text-white">
                                {formatVND(it.unitPrice * it.quantity)}
                              </strong>
                            </li>
                          ))}
                        </ul>
                        <span className="tabular-nums font-display text-2xl font-extrabold text-white">
                          {formatVND(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
