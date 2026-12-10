"use client";

import React from "react";
import { useApp } from "@/components/providers/AppProvider";

/**
 * Smooth editorial fade-up reveal when entering /store or #supplements.
 */
export function TransitionMainWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supplementTransition } = useApp();
  const isSplitting =
    supplementTransition.active && supplementTransition.phase === "split";

  return (
    <main
      className={`flex-1 transition-all duration-300 ease-out ${
        isSplitting ? "animate-[editorialReveal_340ms_cubic-bezier(0.22,1,0.36,1)_forwards]" : ""
      }`}
    >
      {children}
    </main>
  );
}
