"use client";

import React from "react";
import { useApp } from "@/components/providers/AppProvider";

/**
 * Smooth editorial fade-up reveal + safe left padding gutter synced to --dock-offset
 * so the expanded desktop Rubber Dock never overlaps left-aligned content.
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
      className={`flex-1 transition-[padding,opacity,transform] duration-300 ease-out lg:pl-[var(--dock-offset,0px)] 2xl:pl-0 ${
        isSplitting
          ? "animate-[editorialReveal_340ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
          : ""
      }`}
    >
      {children}
    </main>
  );
}
