"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";

/**
 * Sleek 0.55s Monochrome Editorial Transition Overlay:
 * Subtle frosted veil + hairline silver light sweep + micro-label
 * with zero second WebGL context overhead.
 */
export function SupplementTransitionScene() {
  const { supplementTransition } = useApp();

  return (
    <AnimatePresence>
      {supplementTransition.active && (
        <motion.div
          key="editorial-store-transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-[#0D0F0E]/55 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3"
          >
            <span className="rounded-full border border-white/15 bg-[#141615]/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-white uppercase shadow-2xl">
              JELYOS · SUPPLEMENT STORE
            </span>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-px w-36 origin-center bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
