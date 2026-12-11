"use client";

import React from "react";
import { Moon, Sun, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";

/**
 * Smart auto-theme pop-up shown when Dark Mode is automatically selected
 * due to Chrome's dark theme or evening hours (after 19:00).
 */
export function ThemeAutoNoticeModal() {
  const { themeAutoNotice, dismissThemeAutoNotice, setThemeMode } = useApp();

  return (
    <AnimatePresence>
      {themeAutoNotice?.open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="theme-notice-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#141615]/95 p-6 text-white shadow-2xl backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={dismissThemeAutoNotice}
              aria-label="Đóng thông báo giao diện"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#9CA3AF] transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white">
                <Moon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <span className="text-[10px] font-semibold tracking-widest text-[#9CA3AF] uppercase">
                  Tự động thích ứng giao diện
                </span>
                <h2 id="theme-notice-title" className="text-base font-bold text-white">
                  Đã chuyển sang Giao diện Tối
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#D1D5DB]">
              {themeAutoNotice.reason} Bạn có muốn giữ giao diện Tối hay chuyển
              sang giao diện Sáng (trắng)?
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={(e) => {
                  setThemeMode("dark", e);
                  dismissThemeAutoNotice();
                }}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-[#0D0F0E] transition-colors hover:bg-[#E5E7EB]"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Giữ giao diện Tối</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  setThemeMode("light", e);
                  dismissThemeAutoNotice();
                }}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 text-xs font-medium text-white transition-colors hover:bg-white/15"
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đổi sang màu Trắng</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
