"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell,
  ShoppingBag,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  Calculator,
  LayoutDashboard,
  Shield,
  Box,
  Palette,
  Sun,
  Moon,
  SlidersHorizontal,
  Home,
  Medal,
  Store,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { stageMorphBridge } from "@/lib/stageMorphBridge";

const NAV_LINKS = [
  { label: "Trang chủ", href: "/#top", sectionId: "top", icon: Home },
  { label: "Thành tích", href: "/#achievements", sectionId: "achievements", icon: Medal },
  { label: "Gói Coaching", href: "/#coaching", sectionId: "coaching", icon: Dumbbell },
  { label: "Cửa hàng", href: "/store", sectionId: "supplements", icon: Store },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    user,
    logout,
    totalQuantity,
    setCartOpen,
    openAuthModal,
    is3DEnabled,
    toggle3D,
    modelMaterialMode,
    toggleModelMaterialMode,
    theme,
    toggleTheme,
    triggerSupplementTransition,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dockSettingsOpen, setDockSettingsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("top");
  const [isScrolled, setIsScrolled] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const dockSettingsRef = useRef<HTMLDivElement>(null);

  // Morph top navbar -> left vertical dock when scrollY > 80px
  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 80;
      setIsScrolled(scrolled);
      if (scrolled) {
        setSettingsOpen(false);
      } else {
        setDockSettingsOpen(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track active section on Home page for white pill highlight
  useEffect(() => {
    if (pathname !== "/") return;
    const ids = ["top", "achievements", "coaching", "supplements"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -50% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // Close settings popovers on outside click or Escape
  useEffect(() => {
    if (!settingsOpen && !dockSettingsOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false);
      }
      if (
        dockSettingsRef.current &&
        !dockSettingsRef.current.contains(e.target as Node)
      ) {
        setDockSettingsOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setDockSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [settingsOpen, dockSettingsOpen]);

  const isNavActive = (link: (typeof NAV_LINKS)[number]) => {
    if (link.href === "/store") {
      return (
        pathname === "/store" ||
        pathname === "/shop" ||
        (pathname === "/" && activeSection === "supplements")
      );
    }
    return pathname === "/" && activeSection === link.sectionId;
  };

  const isCalculatorActive = pathname === "/calculator";

  const handleHomeShowcaseTrigger = (e?: React.MouseEvent) => {
    stageMorphBridge.homeShowcaseStartTime = performance.now();
    if (pathname === "/") {
      e?.preventDefault();
      setActiveSection("top");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderSettingsMenu = (positionClass: string) => (
    <div className={positionClass}>
      <p className="px-3 py-1.5 text-[10px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
        Hiển thị &amp; 3D
      </p>

      <button
        type="button"
        onClick={toggle3D}
        className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white"
      >
        <span className="flex items-center gap-2">
          <Box className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mô hình 3D</span>
        </span>
        <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-white">
          {is3DEnabled ? "Bật" : "Tắt"}
        </span>
      </button>

      {is3DEnabled && theme === "dark" && (
        <button
          type="button"
          onClick={toggleModelMaterialMode}
          className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chất liệu</span>
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-white">
            {modelMaterialMode === "stage-tan" ? "Stage Tan" : "Obsidian"}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={toggleTheme}
        className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white"
      >
        <span className="flex items-center gap-2">
          {theme === "dark" ? (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Giao diện</span>
        </span>
        <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-white">
          {theme === "dark" ? "Tối" : "Sáng"}
        </span>
      </button>
    </div>
  );

  return (
    <>
      {/* TOP HORIZONTAL NAVBAR (Visible on mobile always, and on desktop when scrollY <= 80px) */}
      <header
        className={`sticky top-0 z-40 border-b border-white/10 bg-[#0D0F0E]/85 backdrop-blur-xl transition-all duration-300 ease-out ${
          isScrolled ? "md:-translate-y-full md:opacity-0 md:pointer-events-none" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={handleHomeShowcaseTrigger}
            className="group flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-full pr-1 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-200 group-hover:bg-white group-hover:text-[#0D0F0E]">
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-base font-bold tracking-tight text-white sm:text-lg">
                JELYOS <span className="font-light text-[#9CA3AF]">COACHING</span>
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium tracking-widest text-[#9CA3AF] uppercase sm:block">
                Nguyễn Trung Hậu · Natural Athlete
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links with Active White Pill Highlight */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#141615]/80 p-1 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href === "/store") {
                      e.preventDefault();
                      triggerSupplementTransition("store", e.currentTarget);
                    } else if (link.sectionId === "top") {
                      handleHomeShowcaseTrigger(e);
                    } else if (pathname === "/" && link.sectionId) {
                      setActiveSection(link.sectionId);
                    }
                  }}
                  className={`flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                    active
                      ? "bg-white text-[#0D0F0E] shadow-sm"
                      : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/calculator"
              className={`flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                isCalculatorActive
                  ? "bg-white text-[#0D0F0E] shadow-sm"
                  : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>TDEE &amp; Macro</span>
            </Link>
          </nav>

          {/* Actions: Display Settings Popover + Cart + Auth */}
          <div className="flex shrink-0 items-center gap-2">
            <div ref={settingsRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setSettingsOpen((prev) => !prev)}
                aria-expanded={settingsOpen}
                aria-label="Tùy chỉnh hiển thị 3D và giao diện"
                title="Tùy chỉnh hiển thị (3D, Chất liệu, Giao diện)"
                className={`flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 ${
                  settingsOpen
                    ? "border-white/40 bg-white/15 text-white"
                    : "border-white/15 bg-white/5 text-[#D1D5DB] hover:bg-white/10 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">Tùy chỉnh</span>
              </button>

              {settingsOpen &&
                renderSettingsMenu(
                  "absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-white/15 bg-[#141615]/95 p-2 shadow-2xl backdrop-blur-xl"
                )}
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
              className="relative flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">Giỏ hàng</span>
              <span className="tabular-nums inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-[#0D0F0E]">
                {totalQuantity}
              </span>
            </button>

            {user ? (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link
                  href="/dashboard"
                  className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="max-w-[84px] truncate xl:max-w-[110px]">
                    {user.fullName}
                  </span>
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#0D0F0E] transition-colors hover:bg-white/90"
                  >
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Đăng xuất"
                  className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#9CA3AF] transition-colors duration-150 hover:border-white/30 hover:text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 md:flex">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/20 bg-transparent px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-white/10"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-semibold text-[#0D0F0E] transition-colors duration-150 hover:bg-white/90"
                >
                  Đăng ký
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={mobileOpen}
              className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-150 hover:bg-white/10 lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#0D0F0E]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isNavActive(link);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      setMobileOpen(false);
                      if (link.href === "/store") {
                        e.preventDefault();
                        triggerSupplementTransition("store", e.currentTarget);
                      } else if (link.sectionId === "top") {
                        handleHomeShowcaseTrigger(e);
                      }
                    }}
                    className={`flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium transition-colors duration-150 ${
                      active
                        ? "bg-white text-[#0D0F0E]"
                        : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/calculator"
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-base font-medium transition-colors duration-150 ${
                  isCalculatorActive
                    ? "bg-white text-[#0D0F0E]"
                    : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Tính TDEE &amp; Macro</span>
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-base font-medium text-[#9CA3AF] transition-colors duration-150 hover:bg-white/10 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>Trang Học viên (/dashboard)</span>
              </Link>
              <button
                type="button"
                onClick={toggle3D}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium text-[#9CA3AF] hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>Hiệu ứng 3D</span>
                </span>
                <span className="text-xs font-semibold text-white">
                  {is3DEnabled ? "Đang bật" : "Đang tắt"}
                </span>
              </button>
              {is3DEnabled && theme === "dark" && (
                <button
                  type="button"
                  onClick={toggleModelMaterialMode}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium text-[#9CA3AF] hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <Palette className="h-4 w-4" aria-hidden="true" />
                    <span>Chất liệu 3D</span>
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {modelMaterialMode === "stage-tan" ? "Stage Tan" : "Obsidian"}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium text-[#9CA3AF] hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Giao diện</span>
                </span>
                <span className="text-xs font-semibold text-white">
                  {theme === "dark" ? "Tối (Dark)" : "Sáng (Light)"}
                </span>
              </button>
            </nav>

            <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
              {user ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <UserIcon className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
                    <span className="font-semibold">{user.fullName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#0D0F0E]"
                      >
                        <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Admin</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/20 px-4 text-sm font-medium text-white"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal("login");
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-white/20 text-sm font-medium text-white"
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal("register");
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-white text-sm font-semibold text-[#0D0F0E]"
                  >
                    Đăng ký
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* LEFT VERTICAL GLASSMORPHIC SIDEBAR DOCK (Desktop md+ when scrollY > 80px) */}
      <AnimatePresence>
        {isScrolled && (
          <motion.aside
            key="left-vertical-dock"
            aria-label="Thanh điều hướng nhanh bên trái"
            initial={{ opacity: 0, x: -24, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-[#141615]/85 p-2 shadow-2xl backdrop-blur-xl md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  title={link.label}
                  aria-label={link.label}
                  onClick={(e) => {
                    if (link.href === "/store") {
                      e.preventDefault();
                      triggerSupplementTransition("store", e.currentTarget);
                    } else if (link.sectionId === "top") {
                      handleHomeShowcaseTrigger(e);
                    } else if (pathname === "/" && link.sectionId) {
                      setActiveSection(link.sectionId);
                    }
                  }}
                  className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                    active
                      ? "bg-white text-[#0D0F0E] shadow-sm"
                      : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-white/15 bg-[#141615]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100">
                    {link.label}
                  </span>
                </Link>
              );
            })}

            <Link
              href="/calculator"
              title="TDEE & Macro"
              aria-label="TDEE & Macro"
              className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                isCalculatorActive
                  ? "bg-white text-[#0D0F0E] shadow-sm"
                  : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-white/15 bg-[#141615]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100">
                TDEE &amp; Macro
              </span>
            </Link>

            <span className="my-0.5 h-px w-6 bg-white/15" aria-hidden="true" />

            {/* Dock Settings Popover Trigger */}
            <div ref={dockSettingsRef} className="relative">
              <button
                type="button"
                onClick={() => setDockSettingsOpen((prev) => !prev)}
                title="Tùy chỉnh hiển thị"
                aria-label="Tùy chỉnh hiển thị"
                aria-expanded={dockSettingsOpen}
                className={`group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors duration-150 ${
                  dockSettingsOpen
                    ? "bg-white/15 text-white"
                    : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {!dockSettingsOpen && (
                  <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-white/15 bg-[#141615]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100">
                    Tùy chỉnh
                  </span>
                )}
              </button>

              {dockSettingsOpen &&
                renderSettingsMenu(
                  "absolute left-13 bottom-0 z-50 w-60 rounded-2xl border border-white/15 bg-[#141615]/95 p-2 shadow-2xl backdrop-blur-xl"
                )}
            </div>

            {/* Dock Cart Button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              title={`Giỏ hàng (${totalQuantity})`}
              aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
              className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#9CA3AF] transition-colors duration-150 hover:bg-white/10 hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {totalQuantity > 0 && (
                <span className="tabular-nums absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#0D0F0E]">
                  {totalQuantity}
                </span>
              )}
              <span className="pointer-events-none absolute left-13 whitespace-nowrap rounded-lg border border-white/15 bg-[#141615]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100">
                Giỏ hàng ({totalQuantity})
              </span>
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
