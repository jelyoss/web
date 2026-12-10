"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/components/providers/AppProvider";
import { stageMorphBridge } from "@/lib/stageMorphBridge";

const Hero3DScene = dynamic(
  () => import("./Hero3DScene").then((mod) => mod.Hero3DScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#141615] to-[#0D0F0E]"
      />
    ),
  }
);

export function Fixed3DBackdrop() {
  const { is3DEnabled, modelMaterialMode, theme } = useApp();

  // Trigger the 2.2s 360deg showcase animation automatically upon entering the Home page
  useEffect(() => {
    if (is3DEnabled && stageMorphBridge.homeShowcaseStartTime === null) {
      stageMorphBridge.homeShowcaseStartTime = performance.now();
    }
  }, [is3DEnabled]);

  return (
    <Hero3DScene
      enabled={is3DEnabled}
      materialMode={modelMaterialMode}
      theme={theme}
    />
  );
}
