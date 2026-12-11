"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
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
  PanelLeftClose,
  PanelLeftOpen,
  Smartphone,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import {
  MorphTooltip,
  PhysicsToggleSwitch,
  RollLink,
  RubberDockItem,
  SPRING_BOUNCY,
  SPRING_MORPH,
  SPRING_SNAPPY,
  useTactileMotion,
} from "@/components/motion";

const NAV_LINKS = [
  { index: "01", label: "Trang chủ", href: "/#top", sectionId: "top", icon: Home },
  { index: "02", label: "Thành tích", href: "/#achievements", sectionId: "achievements", icon: Medal },
  { index: "03", label: "Gói Coaching", href: "/#coaching", sectionId: "coaching", icon: Dumbbell },
  { index: "04", label: "Cửa hàng", href: "/store", sectionId: "supplements", icon: Store },
];

export function Navbar() {
  const pathname = usePathname();
  const { reduced } = useTactileMotion();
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
  const [tabletMenuOpen, setTabletMenuOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dockTooltip, setDockTooltip] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("top");
  const [isScrolled, setIsScrolled] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const dockSettingsRef = useRef<HTMLDivElement>(null);
  const dockMouseY = useMotionValue(Infinity);

  // Sync CSS variable --dock-offset so desktop main content reserves safe left buffer when Dock is visible
  useEffect(() => {
    const offset = !isScrolled ? "0px" : dockCollapsed ? "64px" : "88px";
    document.documentElement.style.setProperty("--dock-offset", offset);
    return () => {
      document.documentElement.style.setProperty("--dock-offset", "0px");
    };
  }, [isScrolled, dockCollapsed]);

  // Morph top navbar -> left vertical Rubber Dock when scrollY > 80px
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

  // Track active section on Home page with Suspense-safe scroll spy + IntersectionObserver fallback
  useEffect(() => {
    if (pathname !== "/") return;
    const ids = ["top", "achievements", "coaching", "supplements"];
    let rafId = 0;

    const computeActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const vh = Math.max(window.innerHeight, 480);
      const triggerY = scrollY + vh * 0.38;

      let current = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (top <= triggerY) {
          current = id;
        }
      }

      // If scrolled near the very bottom of the page, highlight the last available section
      const docHeight = document.documentElement.scrollHeight;
      if (scrollY + vh >= docHeight - 60) {
        for (let i = ids.length - 1; i >= 0; i--) {
          if (document.getElementById(ids[i])) {
            current = ids[i];
            break;
          }
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(computeActiveSection);
    };

    computeActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    // Re-evaluate once async <Suspense> sections (#achievements, #coaching, #supplements) hydrate into DOM
    const mainEl = document.querySelector("main") ?? document.body;
    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(mainEl, { childList: true, subtree: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      mutationObserver.disconnect();
    };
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
  const isAppActive = pathname === "/app";

  const handleHomeShowcaseTrigger = (e?: React.MouseEvent) => {
    if (pathname === "/") {
      e?.preventDefault();
      setActiveSection("top");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderSettingsMenu = (positionClass: string) => (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -6 }}
      transition={SPRING_SNAPPY}
      className={positionClass}
    >
      <p className="px-3 py-1.5 text-[10px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
        Hiển thị &amp; 3D
      </p>

      <div className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/5 hover:text-white">
        <span className="flex items-center gap-2">
          <Box className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mô hình 3D</span>
        </span>
        <PhysicsToggleSwitch
          checked={is3DEnabled}
          onToggle={toggle3D}
          mode="boolean"
          ariaLabel="Bật hoặc tắt mô hình 3D"
        />
      </div>

      {is3DEnabled && theme === "dark" && (
        <button
          type="button"
          onClick={toggleModelMaterialMode}
          className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chất liệu</span>
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {modelMaterialMode === "stage-tan" ? "Stage Tan" : "Obsidian"}
          </span>
        </button>
      )}

      <div className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-white/5 hover:text-white">
        <span className="flex items-center gap-2">
          {theme === "dark" ? (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Giao diện ({theme === "dark" ? "Tối" : "Sáng"})</span>
        </span>
        <PhysicsToggleSwitch
          checked={theme === "light"}
          onToggle={toggleTheme}
          mode="theme"
          ariaLabel="Chuyển giao diện Sáng / Tối"
        />
      </div>
    </motion.div>
  );

  return (
    <>
      {/* TOP HORIZONTAL NAVBAR (Visible on <1024px always, and on desktop lg+ when scrollY <= 80px) */}
      <header
        className={`sticky top-0 z-40 border-b border-white/10 bg-[#0D0F0E]/85 backdrop-blur-xl transition-all duration-300 ease-out ${
          isScrolled
            ? "lg:-translate-y-full lg:opacity-0 lg:pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-4 xl:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={handleHomeShowcaseTrigger}
            className="group flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-full pr-1 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <motion.span
              whileHover={reduced ? undefined : { rotate: -12, scale: 1.06 }}
              transition={SPRING_BOUNCY}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-200 group-hover:bg-white group-hover:text-[#0D0F0E]"
            >
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </motion.span>
            <div className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-sm font-bold tracking-tight text-white sm:text-base xl:text-lg">
                JELYOS{" "}
                <span className="font-light text-[#9CA3AF] lg:hidden xl:inline">
                  COACHING
                </span>
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium tracking-widest text-[#9CA3AF] uppercase 2xl:block">
                Nguyễn Trung Hậu · Natural Athlete
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links with RollLink (01..05) + Highlighted Neon App Tab */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#141615]/80 p-1 lg:flex xl:gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link);
              return (
                <div
                  key={link.href}
                  className="relative"
                  data-active-pill-text={active ? "true" : undefined}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      transition={reduced ? { duration: 0.12 } : SPRING_MORPH}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <RollLink
                    href={link.href}
                    index={link.index}
                    indexClassName="hidden xl:inline"
                    label={link.label}
                    active={active}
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
                    className={`relative z-10 flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white xl:px-2.5 xl:text-xs ${
                      active
                        ? "text-[#0D0F0E]"
                        : "text-[#9CA3AF] hover:text-white"
                    }`}
                  />
                </div>
              );
            })}

            <div
              className="relative"
              data-active-pill-text={isCalculatorActive ? "true" : undefined}
            >
              {isCalculatorActive && (
                <motion.span
                  layoutId="desktop-nav-active-pill"
                  transition={reduced ? { duration: 0.12 } : SPRING_MORPH}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-sm"
                />
              )}
              <RollLink
                href="/calculator"
                index="05"
                indexClassName="hidden xl:inline"
                label="TDEE & Macro"
                active={isCalculatorActive}
                icon={<Calculator className="hidden h-3.5 w-3.5 shrink-0 xl:block" aria-hidden="true" />}
                className={`relative z-10 flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white xl:px-2.5 xl:text-xs ${
                  isCalculatorActive
                    ? "text-[#0D0F0E]"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              />
            </div>

            {/* Highlighted Neon-Lime Glow Outline Tab: Ứng dụng App (/app) */}
            <motion.div
              whileHover={reduced ? undefined : { y: -1.5, scale: 1.03 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
              transition={SPRING_BOUNCY}
              className="relative ml-0.5 shrink-0"
            >
              <Link
                href="/app"
                data-app-nav-outline="true"
                data-active={isAppActive ? "true" : undefined}
                aria-current={isAppActive ? "page" : undefined}
                className={`relative z-10 flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#A3E635]/85 bg-[#A3E635]/[0.07] px-2 py-1.5 text-[11px] font-bold text-[#B4F72E] shadow-[0_0_14px_rgba(163,230,53,0.32),inset_0_0_10px_rgba(163,230,53,0.1)] transition-all duration-250 hover:border-[#B4F72E] hover:bg-[#A3E635]/[0.14] hover:shadow-[0_0_24px_rgba(163,230,53,0.62),inset_0_0_14px_rgba(163,230,53,0.18)] focus-visible:outline-2 focus-visible:outline-[#A3E635] focus-visible:outline-offset-2 xl:gap-1.5 xl:px-3 xl:text-xs ${
                  isAppActive
                    ? "border-[#B4F72E] bg-[#A3E635]/[0.16] shadow-[0_0_22px_rgba(163,230,53,0.58),inset_0_0_12px_rgba(163,230,53,0.18)]"
                    : ""
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Ứng dụng App</span>
                <span
                  data-app-nav-outline-badge="true"
                  className="hidden rounded-full border border-[#A3E635]/55 bg-[#A3E635]/15 px-1.5 py-[1px] text-[9px] font-bold tracking-wider text-[#A3E635] uppercase xl:inline-flex"
                >
                  NEW
                </span>
              </Link>
            </motion.div>
          </nav>

          {/* Actions: Display Settings Popover + Cart + Auth */}
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
            <div ref={settingsRef} className="relative hidden sm:block">
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.94 }}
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
                <span className="hidden 2xl:inline">Tùy chỉnh</span>
              </motion.button>

              <AnimatePresence>
                {settingsOpen &&
                  renderSettingsMenu(
                    "absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-white/15 bg-[#141615]/95 p-2 shadow-2xl backdrop-blur-xl"
                  )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.94 }}
              onClick={() => setCartOpen(true)}
              aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
              className="relative flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden 2xl:inline">Giỏ hàng</span>
              <span className="tabular-nums inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-[#0D0F0E]">
                {totalQuantity}
              </span>
            </motion.button>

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
                  className="flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/20 bg-transparent px-2.5 text-[11px] font-medium text-white transition-colors duration-150 hover:bg-white/10 xl:min-h-[40px] xl:px-3.5 xl:text-xs"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-white px-2.5 text-[11px] font-semibold text-[#0D0F0E] transition-colors duration-150 hover:bg-white/90 xl:min-h-[40px] xl:px-3.5 xl:text-xs"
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
              <motion.span
                animate={{ rotate: mobileOpen ? 90 : 0 }}
                transition={SPRING_SNAPPY}
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </motion.span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer with Spring Stagger */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={SPRING_SNAPPY}
              className="border-t border-white/10 bg-[#0D0F0E]/95 px-4 py-4 backdrop-blur-xl lg:hidden"
            >
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map((link, idx) => {
                  const active = isNavActive(link);
                  return (
                    <motion.div
                      key={link.href}
                      initial={reduced ? undefined : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...SPRING_SNAPPY, delay: idx * 0.04 }}
                    >
                      <Link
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
                        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-base font-medium transition-colors duration-150 ${
                          active
                            ? "bg-white text-[#0D0F0E]"
                            : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="font-numeric text-xs opacity-60">
                          {link.index}
                        </span>
                        <span>{link.label}</span>
                      </Link>
                    </motion.div>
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
                  href="/app"
                  data-app-nav-outline="true"
                  data-active={isAppActive ? "true" : undefined}
                  aria-current={isAppActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="my-1 flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-[#A3E635]/85 bg-[#A3E635]/[0.08] px-3.5 text-base font-bold text-[#B4F72E] shadow-[0_0_16px_rgba(163,230,53,0.28),inset_0_0_10px_rgba(163,230,53,0.08)] transition-all duration-200 hover:border-[#B4F72E] hover:bg-[#A3E635]/[0.15] hover:shadow-[0_0_24px_rgba(163,230,53,0.5)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Ứng dụng App (OpenGym)</span>
                  </span>
                  <span
                    data-app-nav-outline-badge="true"
                    className="rounded-full border border-[#A3E635]/55 bg-[#A3E635]/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#A3E635] uppercase"
                  >
                    FREE
                  </span>
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-base font-medium text-[#9CA3AF] transition-colors duration-150 hover:bg-white/10 hover:text-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Trang Học viên (/dashboard)</span>
                </Link>
                <div className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium text-[#9CA3AF]">
                  <span className="flex items-center gap-2">
                    <Box className="h-4 w-4" aria-hidden="true" />
                    <span>Hiệu ứng 3D</span>
                  </span>
                  <PhysicsToggleSwitch
                    checked={is3DEnabled}
                    onToggle={toggle3D}
                    mode="boolean"
                    ariaLabel="Bật tắt hiệu ứng 3D"
                  />
                </div>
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
                <div className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium text-[#9CA3AF]">
                  <span className="flex items-center gap-2">
                    {theme === "dark" ? (
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Giao diện ({theme === "dark" ? "Tối" : "Sáng"})</span>
                  </span>
                  <PhysicsToggleSwitch
                    checked={theme === "light"}
                    onToggle={toggleTheme}
                    mode="theme"
                    ariaLabel="Chuyển giao diện Sáng / Tối"
                  />
                </div>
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
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* LEFT VERTICAL RUBBER DOCK + MORPH ISLAND COLLAPSE (Desktop lg+ >=1024px when scrollY > 80px) */}
      <AnimatePresence>
        {isScrolled && (
          <motion.aside
            key="left-vertical-dock"
            layout
            aria-label="Thanh điều hướng nhanh bên trái (Rubber Dock)"
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: -28, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -28, scale: 0.9 }}
            transition={SPRING_MORPH}
            onMouseMove={(e) => dockMouseY.set(e.clientY)}
            onMouseLeave={() => {
              dockMouseY.set(Infinity);
              setDockTooltip(null);
            }}
            className="fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-[#141615]/90 p-2 shadow-2xl backdrop-blur-xl lg:flex"
          >
            {/* Unified Morph Tooltip beside dock */}
            <div className="pointer-events-none absolute left-15 top-1/2 z-50 -translate-y-1/2">
              <MorphTooltip text={!dockSettingsOpen ? dockTooltip : null} />
            </div>

            {/* Sidebar Collapse / Morph Island Button */}
            <motion.button
              type="button"
              onClick={() => {
                setDockCollapsed((c) => !c);
                setDockSettingsOpen(false);
              }}
              onMouseEnter={() =>
                setDockTooltip(dockCollapsed ? "Mở rộng Dock" : "Thu gọn Dock")
              }
              onMouseLeave={() => setDockTooltip(null)}
              whileTap={reduced ? undefined : { scale: 0.9 }}
              aria-label={dockCollapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
            >
              {dockCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </motion.button>

            <AnimatePresence initial={false}>
              {!dockCollapsed && (
                <motion.div
                  key="dock-expanded-items"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  transition={SPRING_MORPH}
                  className="flex flex-col items-center gap-1.5"
                >
                  {NAV_LINKS.map((link) => {
                    const active = isNavActive(link);
                    const Icon = link.icon;
                    return (
                      <RubberDockItem
                        key={link.href}
                        mouseAxis={dockMouseY}
                        orientation="vertical"
                        label={`${link.index} · ${link.label}`}
                        active={active}
                        onHoverChange={setDockTooltip}
                      >
                        <Link
                          href={link.href}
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
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                            active
                              ? "bg-white text-[#0D0F0E] shadow-sm"
                              : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </RubberDockItem>
                    );
                  })}

                  <RubberDockItem
                    mouseAxis={dockMouseY}
                    orientation="vertical"
                    label="05 · TDEE & Macro"
                    active={isCalculatorActive}
                    onHoverChange={setDockTooltip}
                  >
                    <Link
                      href="/calculator"
                      aria-label="TDEE & Macro"
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                        isCalculatorActive
                          ? "bg-white text-[#0D0F0E] shadow-sm"
                          : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Calculator className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </RubberDockItem>

                  {/* Highlighted Neon-Lime Glow Outline App Button in Left Dock */}
                  <RubberDockItem
                    mouseAxis={dockMouseY}
                    orientation="vertical"
                    label="06 · Ứng dụng App (OpenGym)"
                    active={isAppActive}
                    onHoverChange={setDockTooltip}
                  >
                    <Link
                      href="/app"
                      data-app-nav-outline="true"
                      data-active={isAppActive ? "true" : undefined}
                      aria-label="Ứng dụng App OpenGym"
                      aria-current={isAppActive ? "page" : undefined}
                      className={`relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#A3E635]/85 bg-[#A3E635]/[0.08] text-[#B4F72E] shadow-[0_0_14px_rgba(163,230,53,0.34),inset_0_0_10px_rgba(163,230,53,0.1)] transition-all duration-200 hover:border-[#B4F72E] hover:bg-[#A3E635]/[0.16] hover:shadow-[0_0_22px_rgba(163,230,53,0.6)] focus-visible:outline-2 focus-visible:outline-[#A3E635] ${
                        isAppActive
                          ? "border-[#B4F72E] bg-[#A3E635]/[0.18] shadow-[0_0_22px_rgba(163,230,53,0.62)]"
                          : ""
                      }`}
                    >
                      <Smartphone className="h-4 w-4" aria-hidden="true" />
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#A3E635] shadow-[0_0_8px_#A3E635]"
                      />
                    </Link>
                  </RubberDockItem>

                  <span className="my-0.5 h-px w-6 bg-white/15" aria-hidden="true" />

                  {/* Dock Settings Popover Trigger */}
                  <div ref={dockSettingsRef} className="relative">
                    <RubberDockItem
                      mouseAxis={dockMouseY}
                      orientation="vertical"
                      label="Tùy chỉnh 3D & Giao diện"
                      onHoverChange={setDockTooltip}
                    >
                      <button
                        type="button"
                        onClick={() => setDockSettingsOpen((prev) => !prev)}
                        aria-label="Tùy chỉnh hiển thị"
                        aria-expanded={dockSettingsOpen}
                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors duration-150 ${
                          dockSettingsOpen
                            ? "bg-white/15 text-white"
                            : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </RubberDockItem>

                    <AnimatePresence>
                      {dockSettingsOpen &&
                        renderSettingsMenu(
                          "absolute left-14 bottom-0 z-50 w-64 rounded-2xl border border-white/15 bg-[#141615]/95 p-2 shadow-2xl backdrop-blur-xl"
                        )}
                    </AnimatePresence>
                  </div>

                  {/* Dock Cart Button */}
                  <RubberDockItem
                    mouseAxis={dockMouseY}
                    orientation="vertical"
                    label={`Giỏ hàng (${totalQuantity})`}
                    onHoverChange={setDockTooltip}
                  >
                    <button
                      type="button"
                      onClick={() => setCartOpen(true)}
                      aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
                      className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#9CA3AF] transition-colors duration-150 hover:bg-white/10 hover:text-white"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      {totalQuantity > 0 && (
                        <span className="tabular-nums absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#0D0F0E]">
                          {totalQuantity}
                        </span>
                      )}
                    </button>
                  </RubberDockItem>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* COMPACT BOTTOM DOCK BAR FOR NARROW / TABLET SCREENS (<1024px) — Never overlaps body copy */}
      <AnimatePresence>
        {isScrolled && (
          <motion.nav
            key="compact-bottom-dock"
            aria-label="Thanh điều hướng gọn cạnh dưới"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.95 }}
            transition={SPRING_SNAPPY}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-2.5 z-40 flex items-center gap-0.5 rounded-full border border-white/15 bg-[#141615]/92 p-1.5 shadow-2xl backdrop-blur-xl sm:left-1/2 sm:gap-1 sm:-translate-x-1/2 lg:hidden"
          >
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link);
              const Icon = link.icon;
              return (
                <Link
                  key={`bottom-${link.href}`}
                  href={link.href}
                  aria-label={link.label}
                  aria-current={active ? "page" : undefined}
                  data-active-pill-text={active ? "true" : undefined}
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
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors sm:h-10 sm:w-10 ${
                    active
                      ? "text-[#0D0F0E]"
                      : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bottom-dock-active-pill"
                      transition={reduced ? { duration: 0.14 } : SPRING_MORPH}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                </Link>
              );
            })}

            <Link
              href="/calculator"
              aria-label="TDEE & Macro"
              aria-current={isCalculatorActive ? "page" : undefined}
              data-active-pill-text={isCalculatorActive ? "true" : undefined}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors sm:h-10 sm:w-10 ${
                isCalculatorActive
                  ? "text-[#0D0F0E]"
                  : "text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              }`}
            >
              {isCalculatorActive && (
                <motion.span
                  layoutId="bottom-dock-active-pill"
                  transition={reduced ? { duration: 0.14 } : SPRING_MORPH}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-sm"
                />
              )}
              <Calculator className="relative z-10 h-4 w-4" aria-hidden="true" />
            </Link>

            {/* Highlighted Neon-Lime Glow Outline App Button in Bottom Dock */}
            <Link
              href="/app"
              data-app-nav-outline="true"
              data-active={isAppActive ? "true" : undefined}
              aria-label="Ứng dụng App (OpenGym)"
              aria-current={isAppActive ? "page" : undefined}
              className={`relative mx-0.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#A3E635]/85 bg-[#A3E635]/[0.1] text-[#B4F72E] shadow-[0_0_14px_rgba(163,230,53,0.38),inset_0_0_8px_rgba(163,230,53,0.12)] transition-all duration-200 hover:border-[#B4F72E] hover:bg-[#A3E635]/[0.18] hover:shadow-[0_0_22px_rgba(163,230,53,0.65)] sm:h-10 sm:w-10 ${
                isAppActive
                  ? "border-[#B4F72E] bg-[#A3E635]/[0.2] shadow-[0_0_22px_rgba(163,230,53,0.65)]"
                  : ""
              }`}
            >
              <Smartphone className="relative z-10 h-4 w-4" aria-hidden="true" />
            </Link>

            <span className="mx-0.5 h-5 w-px bg-white/15" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setTabletMenuOpen(true)}
              aria-label="Mở tùy chỉnh & giỏ hàng"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white sm:h-10 sm:w-10"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* DIMMED BLURRED OVERLAY SHEET FOR <1024px DOCK MENU */}
      <AnimatePresence>
        {tabletMenuOpen && (
          <motion.div
            key="tablet-dock-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setTabletMenuOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-md lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Tùy chỉnh hiển thị và điều hướng nhanh"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#141615] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain"
            >
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-xs font-bold tracking-widest text-white uppercase">
                  Tùy chỉnh nhanh
                </span>
                <button
                  type="button"
                  onClick={() => setTabletMenuOpen(false)}
                  aria-label="Đóng bảng tùy chỉnh"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {renderSettingsMenu("space-y-1")}
              <button
                type="button"
                onClick={() => {
                  setTabletMenuOpen(false);
                  setCartOpen(true);
                }}
                className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#0D0F0E]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Mở giỏ hàng ({totalQuantity})</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
