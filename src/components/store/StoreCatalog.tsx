"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  SlidersHorizontal,
  Info,
  X,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { formatVND } from "@/lib/format";
import type { ProductDTO } from "@/types/domain";
import {
  DotMatrixSpotlightBackdrop,
  MagneticWrapper,
  MaskedHeadlineReveal,
  OdometerCounter,
  ScrambleText,
  SpotlightCard,
  SpotlightPill,
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_SNAPPY,
  WordRoll,
  useTactileMotion,
} from "@/components/motion";

const EMPTY_SUBSCRIBE = () => () => {};

const DESIGNBOOKMARK_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
};

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

type PriceRange = "all" | "under_500k" | "500k_1500k" | "over_1500k";

function StoreProductCard({
  product,
  index,
  onInspect,
}: {
  product: ProductDTO;
  index: number;
  onInspect: (product: ProductDTO) => void;
}) {
  const { addToCart } = useApp();
  const { reduced } = useTactileMotion();
  const def = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const [variantId, setVariantId] = useState(def?.id ?? "");
  const [justAdded, setJustAdded] = useState(false);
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

  const handleAdd = () => {
    if (active.stock <= 0) return;
    addToCart({
      variantId: active.id,
      productId: product.id,
      productName: product.name,
      variantLabel: `${active.flavor} · ${active.weight}`,
      unitPrice: price,
      imageUrl: active.imageUrl || product.imageUrl,
      stock: active.stock,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1250);
  };

  return (
    <motion.div
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        reduced
          ? { duration: 0.16 }
          : { ...DESIGNBOOKMARK_SPRING, delay: Math.min((index % 4) * 0.06, 0.24) }
      }
      className="h-full will-change-transform"
    >
      <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#141615]/92 p-4 backdrop-blur-md transition-colors duration-200 hover:border-white/30">
        <div className="flex h-full flex-col justify-between">
          <div>
            {/* Product Visual with Spring Hover Lift + Scale */}
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-[#0D0F0E]">
              <motion.img
                src={active.imageUrl || product.imageUrl}
                alt={product.name}
                loading={index < 4 ? "eager" : "lazy"}
                decoding="async"
                whileHover={reduced ? undefined : { scale: 1.06, y: -4 }}
                transition={DESIGNBOOKMARK_SPRING}
                className="h-full w-full object-cover will-change-transform"
              />
              <span className="absolute left-3 top-3 rounded-lg border border-white/10 bg-[#141615]/92 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                {product.category.name}
              </span>
              {hasDiscount && (
                <span className="font-numeric absolute right-3 top-3 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0D0F0E] shadow-sm">
                  <OdometerCounter
                    value={discountPct}
                    prefix="-"
                    suffix="%"
                    trigger="mount"
                  />
                </span>
              )}
              <motion.button
                type="button"
                whileHover={reduced ? undefined : { scale: 1.08 }}
                whileTap={reduced ? undefined : { scale: 0.92 }}
                transition={SPRING_SNAPPY}
                onClick={() => onInspect(product)}
                aria-label={`Xem bảng dinh dưỡng ${product.name}`}
                className="absolute bottom-3 right-3 flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#141615]/92 text-[#D1D5DB] backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
              >
                <Info className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>

            <p className="mt-4 text-[11px] font-bold tracking-widest text-[#9CA3AF] uppercase">
              {product.brand}
            </p>
            <h2 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug text-white sm:text-xl">
              {product.name}
            </h2>
            {product.subtitle && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9CA3AF]">
                {product.subtitle}
              </p>
            )}

            {/* Variant Flavor & Weight Pills with Spring Active Feedback */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {product.variants.map((v) => {
                const selected = v.id === active.id;
                return (
                  <motion.button
                    key={v.id}
                    type="button"
                    whileTap={reduced ? undefined : { scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => setVariantId(v.id)}
                    data-active-pill-text={selected ? "true" : undefined}
                    className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-left text-[11px] font-semibold transition-colors ${
                      selected
                        ? "border-white bg-white text-[#0D0F0E]"
                        : "border-white/10 bg-[#0D0F0E] text-[#9CA3AF] hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {v.flavor} · {v.weight}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-xl font-extrabold text-white sm:text-2xl">
                  <OdometerCounter
                    value={price}
                    format="vnd"
                    suffix="₫"
                    trigger="mount"
                  />
                </span>
                {hasDiscount && (
                  <span className="tabular-nums text-xs text-[#9CA3AF] line-through">
                    {formatVND(active.originalPrice)}
                  </span>
                )}
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
                  active.stock > 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {active.stock > 0 ? (
                  <OdometerCounter
                    value={active.stock}
                    prefix="Còn "
                    trigger="mount"
                  />
                ) : (
                  "Hết hàng"
                )}
              </span>
            </div>

            <MagneticWrapper strength={0.18} className="mt-3 w-full">
              <motion.button
                type="button"
                disabled={active.stock <= 0}
                whileTap={reduced ? undefined : { scale: 0.96 }}
                transition={SPRING_BOUNCY}
                onClick={handleAdd}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="added"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Đã thêm vào giỏ</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-2"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Thêm vào giỏ</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </MagneticWrapper>
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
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
  const { reduced } = useTactileMotion();
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const [activeCategory, setActiveCategory] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );
  const [inspectProduct, setInspectProduct] = useState<ProductDTO | null>(null);

  useEffect(() => {
    if (!inspectProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectProduct(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [inspectProduct]);

  const categoryTabs = useMemo(
    () => [
      { id: "all", slug: "all", label: `Tất cả (${products.length})` },
      { id: "whey-all", slug: "whey-all", label: "Whey Protein" },
      ...categories.map((c) => ({ id: c.id, slug: c.slug, label: c.name })),
    ],
    [categories, products.length]
  );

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
    <section className="relative overflow-hidden bg-[#0D0F0E] pt-10 pb-28 lg:py-14">
      <DotMatrixSpotlightBackdrop
        variant="section"
        coordinateLabel="JELYOS · SUPPLEMENT LAB"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-[#9CA3AF] transition-colors hover:text-white sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Quay về Trang chủ</span>
            </Link>

            <div className="mt-3">
              <SpotlightPill>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <ScrambleText text="100% AUTHENTIC · COACH CURATED" />
                </span>
              </SpotlightPill>
            </div>

            <MaskedHeadlineReveal className="mt-3" trigger="mount">
              <h1 className="font-display text-3xl font-extrabold leading-[1.18] tracking-tight text-white uppercase sm:text-5xl">
                <WordRoll text="CỬA HÀNG" trigger="mount" />{" "}
                <span className="font-light text-[#9CA3AF]">
                  <WordRoll text="SUPPLEMENTS" trigger="mount" delay={0.1} />
                </span>
              </h1>
            </MaskedHeadlineReveal>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
              Thực phẩm bổ sung chính hãng 100% do Coach Nguyễn Trung Hậu tuyển
              chọn — kiểm tra bảng thành phần Nutrition Facts trực tiếp &amp; giao
              hàng toàn quốc.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <MagneticWrapper strength={0.18}>
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.95 }}
                transition={SPRING_SNAPPY}
                onClick={() => setCartOpen(true)}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-[#141615]/90 px-4 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/10"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Giỏ hàng</span>
                <span className="font-numeric inline-flex min-h-[22px] min-w-[22px] items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-[#0D0F0E]">
                  <OdometerCounter
                    value={isClient ? totalQuantity : 0}
                    trigger="mount"
                  />
                </span>
              </motion.button>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2}>
              <Link
                href="/checkout"
                className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-5 text-sm font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
              >
                <span>Thanh toán</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </MagneticWrapper>
          </div>
        </div>

        {/* Elastic Tab Pill Category Bar + Search + Price/Sort Filters */}
        <SpotlightCard
          glint={false}
          showDots={false}
          className="mt-8 rounded-2xl border border-white/10 bg-[#141615]/90 p-4 backdrop-blur-md sm:p-5"
        >
          <div
            role="tablist"
            aria-label="Lọc theo danh mục sản phẩm"
            className="flex flex-wrap gap-1.5"
          >
            {categoryTabs.map((tab) => {
              const active = activeCategory === tab.slug;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-active-pill-text={active ? "true" : undefined}
                  onClick={() => setActiveCategory(tab.slug)}
                  className={`relative min-h-[40px] cursor-pointer rounded-full px-4 text-xs font-bold transition-colors ${
                    active
                      ? "text-[#0D0F0E]"
                      : "text-[#9CA3AF] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="store-category-pill"
                      transition={reduced ? { duration: 0.14 } : SPRING_MORPH}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Tìm tên sản phẩm, thương hiệu..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0D0F0E] pl-10 pr-3 text-sm text-white placeholder-[#6B7280] transition-colors focus:border-white/40 focus:outline-none"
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
        </SpotlightCard>

        {/* Live Filtered Count Strip */}
        <div className="mt-5 flex items-center justify-between text-xs font-medium text-[#9CA3AF]">
          <span>
            Hiển thị{" "}
            <strong className="font-bold text-white">
              <OdometerCounter value={filtered.length} trigger="mount" />
            </strong>{" "}
            sản phẩm chính hãng
          </span>
          {(activeCategory !== "all" || priceRange !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setPriceRange("all");
                setQuery("");
              }}
              className="cursor-pointer font-semibold text-white underline underline-offset-4 hover:opacity-80"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={DESIGNBOOKMARK_SPRING}
            className="mt-6 rounded-2xl border border-white/10 bg-[#141615] p-12 text-center"
          >
            <p className="font-display text-2xl font-bold text-white">
              Không tìm thấy sản phẩm phù hợp
            </p>
            <p className="mt-1.5 text-sm text-[#9CA3AF]">
              Thử đổi danh mục hoặc từ khóa tìm kiếm để xem toàn bộ thực phẩm bổ
              sung chính hãng.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setPriceRange("all");
                setQuery("");
              }}
              className="mt-5 min-h-[44px] cursor-pointer rounded-full bg-white px-6 text-sm font-bold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
            >
              Đặt lại bộ lọc
            </button>
          </motion.div>
        ) : (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p, idx) => (
              <StoreProductCard
                key={p.id}
                product={p}
                index={idx}
                onInspect={(prod) => setInspectProduct(prod)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Nutrition Facts Portal Modal (z-[9999] with scroll lock & Light/Dark harmony) */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {inspectProduct && (
              <motion.div
                key="store-nutrition-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setInspectProduct(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
                role="dialog"
                aria-modal="true"
                aria-label={`Thông tin dinh dưỡng ${inspectProduct.name}`}
              >
                <motion.div
                  initial={
                    reduced ? { opacity: 0 } : { opacity: 0, scale: 0.93, y: 16 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }
                  }
                  transition={DESIGNBOOKMARK_SPRING}
                  onClick={(e) => e.stopPropagation()}
                  className="max-h-[88dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-[#141615] p-6 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold tracking-wider text-[#9CA3AF] uppercase">
                        {inspectProduct.brand} · {inspectProduct.category.name}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
                        {inspectProduct.name}
                      </h3>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={reduced ? undefined : { scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setInspectProduct(null)}
                      aria-label="Đóng chi tiết sản phẩm"
                      className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#9CA3AF] hover:border-white/40 hover:text-white"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                    {inspectProduct.description}
                  </p>

                  {inspectProduct.nutritionFacts && (
                    <div className="mt-5 rounded-xl border border-white/10 bg-[#0D0F0E] p-4">
                      <h4 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                        Nutrition Facts / Thông Số Dinh Dưỡng
                      </h4>
                      <dl className="mt-3 divide-y divide-white/10 text-sm">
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
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
