"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { formatVND } from "@/lib/format";
import type { ProductDTO } from "@/types/domain";
import {
  LoadingSuccessButton,
  MagneticWrapper,
  OdometerCounter,
  ScrambleText,
  SPRING_BOUNCY,
  WordRoll,
  type ButtonAsyncState,
  useTactileMotion,
} from "@/components/motion";

function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useApp();
  const { reduced } = useTactileMotion();
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id ?? ""
  );
  const [cartBtnState, setCartBtnState] = useState<ButtonAsyncState>("idle");

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;

  if (!activeVariant) return null;

  const currentPrice = activeVariant.salePrice ?? activeVariant.originalPrice;
  const hasDiscount =
    activeVariant.salePrice !== null &&
    activeVariant.salePrice < activeVariant.originalPrice;
  const discountPercent = hasDiscount
    ? Math.round(
        ((activeVariant.originalPrice - currentPrice) /
          activeVariant.originalPrice) *
          100
      )
    : 0;

  const handleQuickAdd = () => {
    if (activeVariant.stock <= 0 || cartBtnState !== "idle") return;
    addToCart({
      variantId: activeVariant.id,
      productId: product.id,
      productName: product.name,
      variantLabel: `${activeVariant.flavor} · ${activeVariant.weight}`,
      unitPrice: currentPrice,
      imageUrl: activeVariant.imageUrl || product.imageUrl,
      stock: activeVariant.stock,
    });
    setCartBtnState("success");
    setTimeout(() => setCartBtnState("idle"), 1150);
  };

  return (
    <motion.article
      whileHover={reduced ? undefined : { y: -5 }}
      transition={SPRING_BOUNCY}
      className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141615]/80 p-4 backdrop-blur-md transition-colors duration-200 hover:border-white/30"
    >
      <div>
        {/* Product Image + Badges */}
        <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#0D0F0E]">
          <img
            src={activeVariant.imageUrl || product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#0D0F0E]/85 px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-sm">
            {product.category.name}
          </span>
          {hasDiscount && (
            <span className="font-numeric absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#0D0F0E]">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Brand & Title */}
        <p className="mt-4 text-[11px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
          {product.brand}
        </p>
        <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-white">
          {product.name}
        </h3>

        {/* Nutrition Summary */}
        {product.subtitle && (
          <p className="mt-1.5 line-clamp-2 text-xs text-[#9CA3AF]">
            {product.subtitle}
          </p>
        )}

        {/* Variant Selector (CustomSelect) */}
        {product.variants.length > 0 && (
          <div className="mt-3">
            <CustomSelect
              id={`variant-${product.id}`}
              ariaLabel={`Chọn hương vị và trọng lượng cho ${product.name}`}
              size="sm"
              value={activeVariant.id}
              onChange={setSelectedVariantId}
              options={product.variants.map((v) => ({
                value: v.id,
                label: `${v.flavor} · ${v.weight} (${
                  v.stock > 0 ? `Còn ${v.stock}` : "Hết hàng"
                })`,
              }))}
            />
          </div>
        )}
      </div>

      {/* Price (Odometer) + Quick Add to Cart (Loading -> Success) */}
      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">
              <OdometerCounter
                value={currentPrice}
                format="vnd"
                suffix="₫"
                trigger="mount"
              />
            </span>
            {hasDiscount && (
              <span className="font-numeric text-xs text-[#6B7280] line-through">
                {formatVND(activeVariant.originalPrice)}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D1D5DB]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {activeVariant.stock > 0 ? "Sẵn hàng" : "Tạm hết"}
          </span>
        </div>

        <LoadingSuccessButton
          type="button"
          state={cartBtnState}
          disabled={activeVariant.stock <= 0}
          onClick={handleQuickAdd}
          successLabel="Đã thêm vào giỏ!"
          idleContent={
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Thêm vào giỏ</span>
            </>
          }
          className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#0D0F0E] transition-colors duration-200 hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
    </motion.article>
  );
}

export function FeaturedSupplementsSection({
  products,
}: {
  products: ProductDTO[];
}) {
  const { triggerSupplementTransition } = useApp();

  return (
    <section
      id="supplements"
      className="relative z-20 border-t border-white/10 bg-[#0D0F0E] pt-20 pb-28 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-widest text-[#D1D5DB] uppercase">
              <ScrambleText text="04 · SUPPLEMENT STORE" />
            </span>
            <h2 className="mt-4 pt-1 text-3xl font-extrabold leading-[1.22] tracking-tight text-white uppercase sm:text-5xl">
              <WordRoll text="THỰC PHẨM BỔ SUNG" />{" "}
              <span className="font-light text-[#9CA3AF]">
                <WordRoll text="CHÍNH HÃNG" delay={0.14} />
              </span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
              Tuyển chọn trực tiếp bởi Coach Nguyễn Trung Hậu — Whey Isolate,
              Creatine Monohydrate và Pre-Workout rõ nguồn gốc, tối ưu hiệu suất
              tập luyện.
            </p>
          </div>

          <MagneticWrapper strength={0.22}>
            <Link
              href="/store"
              onClick={(e) => {
                e.preventDefault();
                triggerSupplementTransition("store", e.currentTarget);
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors duration-150 hover:bg-white hover:text-[#0D0F0E]"
            >
              <span>Xem toàn bộ cửa hàng</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </MagneticWrapper>
        </div>

        {/* 4 Featured Supplement Products */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
