"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  SlidersHorizontal,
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

function ShopCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useApp();
  const def = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const [variantId, setVariantId] = useState(def?.id ?? "");
  const active = product.variants.find((v) => v.id === variantId) ?? def;

  if (!active) return null;
  const price = active.salePrice ?? active.originalPrice;
  const hasDiscount =
    active.salePrice !== null && active.salePrice < active.originalPrice;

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
        </div>

        <p className="mt-4 text-xs font-bold tracking-wider text-[#9CA3AF] uppercase">
          {product.brand}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          {product.name}
        </h2>
        {product.subtitle && (
          <p className="mt-1 text-xs text-[#9CA3AF]">{product.subtitle}</p>
        )}

        <div className="mt-3">
          <CustomSelect
            ariaLabel={`Chọn biến thể cho ${product.name}`}
            size="sm"
            value={active.id}
            onChange={setVariantId}
            options={product.variants.map((v) => ({
              value: v.id,
              label: `${v.flavor} · ${v.weight} (${
                v.stock > 0 ? `Còn ${v.stock}` : "Hết hàng"
              })`,
            }))}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="flex items-baseline justify-between">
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
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D1D5DB]">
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
          className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-[#0D0F0E] px-4 text-sm font-bold hover:bg-[#E5E7EB] disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Thêm vào giỏ</span>
        </button>
      </div>
    </article>
  );
}

export function ShopCatalog({
  products,
  categories,
}: {
  products: ProductDTO[];
  categories: CategoryItem[];
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (activeCategory !== "all" && p.category.slug !== activeCategory) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sort !== "featured") {
      const getPrice = (p: ProductDTO) => {
        const v = p.variants.find((x) => x.isDefault) ?? p.variants[0];
        return v ? v.salePrice ?? v.originalPrice : 0;
      };
      list = [...list].sort((a, b) =>
        sort === "price_asc"
          ? getPrice(a) - getPrice(b)
          : getPrice(b) - getPrice(a)
      );
    }

    return list;
  }, [activeCategory, products, query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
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
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#141615] p-4 lg:flex-row lg:items-center lg:justify-between">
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

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Tìm Whey, Creatine..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] pl-9 pr-3 text-sm text-white placeholder-[#6B7280] focus:border-white/40 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <SlidersHorizontal
              className="h-4 w-4 text-[#9CA3AF]"
              aria-hidden="true"
            />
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
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <ShopCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
