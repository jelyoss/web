"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  SlidersHorizontal,
  Info,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { formatVND } from "@/lib/format";
import type { ProductDTO } from "@/types/domain";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

type PriceRange = "all" | "under_500k" | "500k_1500k" | "over_1500k";

function StoreProductCard({
  product,
  onInspect,
}: {
  product: ProductDTO;
  onInspect: (product: ProductDTO) => void;
}) {
  const { addToCart } = useApp();
  const def = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const [variantId, setVariantId] = useState(def?.id ?? "");
  const active = product.variants.find((v) => v.id === variantId) ?? def;

  if (!active) return null;
  const price = active.salePrice ?? active.originalPrice;
  const hasDiscount =
    active.salePrice !== null && active.salePrice < active.originalPrice;
  const discountPct = hasDiscount
    ? Math.round(
        ((active.originalPrice - price) / active.originalPrice) * 100
      )
    : 0;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#141615] p-4 transition-all duration-200 hover:border-white/30">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#0D0F0E]">
          <img
            src={active.imageUrl || product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-lg bg-[#141615]/95 px-2.5 py-1 text-[11px] font-bold text-white">
            {product.category.name}
          </span>
          {hasDiscount && (
            <span className="tabular-nums absolute right-3 top-3 rounded-lg bg-white text-[#0D0F0E] px-2.5 py-1 text-[11px] font-bold ">
              -{discountPct}%
            </span>
          )}
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={`Xem bảng dinh dưỡng ${product.name}`}
            className="absolute bottom-3 right-3 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#141615]/95 text-[#9CA3AF] transition-colors hover:border-white/40 hover:text-white"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-xs font-bold tracking-wider text-[#9CA3AF] uppercase">
          {product.brand}
        </p>
        <h2 className="mt-1 line-clamp-2 font-display text-2xl font-bold leading-tight text-white">
          {product.name}
        </h2>
        {product.subtitle && (
          <p className="mt-1.5 line-clamp-2 text-xs text-[#9CA3AF]">
            {product.subtitle}
          </p>
        )}

        {/* Variant Flavor & Weight Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.variants.map((v) => {
            const selected = v.id === active.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                  selected
                    ? "border-white/40 bg-white/10 text-white"
                    : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-[#94A3B8]"
                }`}
              >
                {v.flavor} · {v.weight}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums font-display text-2xl font-extrabold text-white">
              {formatVND(price)}
            </span>
            {hasDiscount && (
              <span className="tabular-nums text-xs text-[#9CA3AF] line-through">
                {formatVND(active.originalPrice)}
              </span>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
              active.stock > 0 ? "text-[#D1D5DB]" : "text-[#EF4444]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {active.stock > 0 ? `Còn ${active.stock}` : "Hết hàng"}
          </span>
        </div>

        <button
          type="button"
          disabled={active.stock <= 0}
          onClick={() =>
            addToCart({
              variantId: active.id,
              productId: product.id,
              productName: product.name,
              variantLabel: `${active.flavor} · ${active.weight}`,
              unitPrice: price,
              imageUrl: active.imageUrl || product.imageUrl,
              stock: active.stock,
            })
          }
          className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold transition-colors duration-200 hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Thêm vào giỏ</span>
        </button>
      </div>
    </article>
  );
}

export function StoreCatalog({
  products,
  categories,
}: {
  products: ProductDTO[];
  categories: CategoryItem[];
}) {
  const { totalQuantity, setCartOpen } = useApp();
  const [activeCategory, setActiveCategory] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );
  const [inspectProduct, setInspectProduct] = useState<ProductDTO | null>(null);

  const getProductBasePrice = (p: ProductDTO) => {
    const v = p.variants.find((x) => x.isDefault) ?? p.variants[0];
    return v ? v.salePrice ?? v.originalPrice : 0;
  };

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (activeCategory === "whey-all") {
        if (
          p.category.slug !== "whey-isolate" &&
          p.category.slug !== "whey-blend"
        ) {
          return false;
        }
      } else if (
        activeCategory !== "all" &&
        p.category.slug !== activeCategory
      ) {
        return false;
      }

      const price = getProductBasePrice(p);
      if (priceRange === "under_500k" && price >= 500000) return false;
      if (
        priceRange === "500k_1500k" &&
        (price < 500000 || price > 1500000)
      ) {
        return false;
      }
      if (priceRange === "over_1500k" && price <= 1500000) return false;

      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q) ||
          (p.subtitle ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sort !== "featured") {
      list = [...list].sort((a, b) =>
        sort === "price_asc"
          ? getProductBasePrice(a) - getProductBasePrice(b)
          : getProductBasePrice(b) - getProductBasePrice(a)
      );
    }

    return list;
  }, [activeCategory, priceRange, products, query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay về Trang chủ</span>
          </Link>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-white uppercase sm:text-5xl">
            CỬA HÀNG <span className="text-white">SUPPLEMENTS</span>
          </h1>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Thực phẩm bổ sung chính hãng 100% do Coach Nguyễn Trung Hậu tuyển
            chọn — hỗ trợ kiểm tra bảng thành phần &amp; giao hàng toàn quốc.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-[#141615] px-4 text-sm font-bold text-white hover:bg-white text-[#0D0F0E] hover:"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Giỏ hàng ({totalQuantity})</span>
          </button>
          <Link
            href="/checkout"
            className="flex min-h-[44px] items-center rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold hover:bg-[#E5E7EB]"
          >
            Thanh toán
          </Link>
        </div>
      </div>

      {/* Category Tabs + Search + Price Filter */}
      <div className="mt-8 space-y-4 rounded-xl border border-white/10 bg-[#141615] p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
              activeCategory === "all"
                ? "bg-white text-[#0D0F0E] "
                : "border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40"
            }`}
          >
            Tất cả ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory("whey-all")}
            className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
              activeCategory === "whey-all"
                ? "bg-white text-[#0D0F0E] "
                : "border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40"
            }`}
          >
            Whey Protein
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.slug)}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                activeCategory === c.slug
                  ? "bg-white text-[#0D0F0E] "
                  : "border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Tìm tên sản phẩm, thương hiệu..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] pl-9 pr-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal
                className="h-4 w-4 text-[#9CA3AF]"
                aria-hidden="true"
              />
              <CustomSelect
                ariaLabel="Lọc khoảng giá"
                size="sm"
                className="w-48"
                value={priceRange}
                onChange={(val) => setPriceRange(val as PriceRange)}
                options={[
                  { value: "all", label: "Tất cả khoảng giá" },
                  { value: "under_500k", label: "Dưới 500.000đ" },
                  { value: "500k_1500k", label: "500.000đ - 1.500.000đ" },
                  { value: "over_1500k", label: "Trên 1.500.000đ" },
                ]}
              />
            </div>

            <CustomSelect
              ariaLabel="Sắp xếp sản phẩm"
              size="sm"
              className="w-44"
              value={sort}
              onChange={(val) =>
                setSort(val as "featured" | "price_asc" | "price_desc")
              }
              options={[
                { value: "featured", label: "Nổi bật nhất" },
                { value: "price_asc", label: "Giá: Thấp → Cao" },
                { value: "price_desc", label: "Giá: Cao → Thấp" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-white/10 bg-[#141615] p-12 text-center">
          <p className="font-display text-2xl font-bold text-white">
            Không tìm thấy sản phẩm phù hợp
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setPriceRange("all");
              setQuery("");
            }}
            className="mt-4 min-h-[44px] cursor-pointer rounded-xl bg-white text-[#0D0F0E] px-5 text-sm font-bold"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <StoreProductCard
              key={p.id}
              product={p}
              onInspect={(prod) => setInspectProduct(prod)}
            />
          ))}
        </div>
      )}

      {/* Nutrition Facts Modal */}
      {inspectProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Thông tin dinh dưỡng ${inspectProduct.name}`}
        >
          <div className="w-full max-w-lg rounded-xl border border-white/20 bg-[#141615] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white uppercase">
                  {inspectProduct.brand} · {inspectProduct.category.name}
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
                  {inspectProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectProduct(null)}
                aria-label="Đóng chi tiết sản phẩm"
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/40"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
              {inspectProduct.description}
            </p>

            {inspectProduct.nutritionFacts && (
              <div className="mt-5 rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                <h4 className="font-display text-lg font-bold text-white uppercase">
                  Nutrition Facts / Thông Số Dinh Dưỡng
                </h4>
                <dl className="mt-3 divide-y divide-[#262D3D] text-sm">
                  {Object.entries(inspectProduct.nutritionFacts).map(
                    ([k, val]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between py-2"
                      >
                        <dt className="capitalize text-[#9CA3AF]">{k}</dt>
                        <dd className="tabular-nums font-bold text-white">
                          {String(val)}
                        </dd>
                      </div>
                    )
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
