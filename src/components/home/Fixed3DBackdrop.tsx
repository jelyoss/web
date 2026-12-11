"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/components/providers/AppProvider";

const Hero3DScene = dynamic(
  () => import("./Hero3DScene").then((mod) => mod.Hero3DScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#0D0F0E]"
      />
    ),
  }
);

export function Fixed3DBackdrop() {
  const { is3DEnabled, modelMaterialMode, theme } = useApp();

  return (
    <Hero3DScene
      enabled={is3DEnabled}
      materialMode={modelMaterialMode}
      theme={theme}
    />
  );
}
