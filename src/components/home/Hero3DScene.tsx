"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useScroll } from "framer-motion";
import { stageMorphBridge } from "@/lib/stageMorphBridge";
import * as THREE from "three";

export type ModelMaterialMode = "stage-tan" | "obsidian-marble";

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Builds a custom MeshPhysicalMaterial with onBeforeCompile fragment/vertex shader
 * that zones hair, V-shaped posing trunks, and warm Stage Tan skin + muscle crevice shadows
 * based on normalized bounding-box height (0.0 feet -> 1.0 head).
 */
function createStageTanMaterial(
  minY: number,
  maxY: number,
  centerX: number,
  halfWidth: number
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#b87344"),
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 1,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMinY = { value: minY };
    shader.uniforms.uMaxY = { value: maxY };
    shader.uniforms.uCenterX = { value: centerX };
    shader.uniforms.uHalfWidth = { value: halfWidth };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vSculptPos;
        varying vec3 vSculptNorm;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vSculptPos = position;
        vSculptNorm = normal;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uMinY;
        uniform float uMaxY;
        uniform float uCenterX;
        uniform float uHalfWidth;
        varying vec3 vSculptPos;
        varying vec3 vSculptNorm;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float normY = clamp((vSculptPos.y - uMinY) / max(uMaxY - uMinY, 0.001), 0.0, 1.0);
        float absX = abs(vSculptPos.x - uCenterX) / max(uHalfWidth, 0.001);

        // Deeper warm brown Stage Tan with muscle-groove shadow modulation
        vec3 tanHighlight = vec3(0.545, 0.290, 0.141); // #8b4a24
        vec3 tanShadow    = vec3(0.231, 0.114, 0.051); // #3b1d0d
        float upwardCrevice = clamp(vSculptNorm.y * 0.45 + 0.55, 0.0, 1.0);
        float frontFacing = clamp(abs(vSculptNorm.z) * 0.65 + 0.35, 0.0, 1.0);
        float skinFactor = clamp(upwardCrevice * 0.65 + frontFacing * 0.35, 0.0, 1.0);
        vec3 skinColor = mix(tanShadow, tanHighlight, skinFactor);

        // Hair zone (normalizedY > 0.91)
        float hairMask = smoothstep(0.905, 0.922, normY);
        vec3 hairColor = vec3(0.078, 0.078, 0.086); // #141416

        // Molded glasses zone on the 3D mesh (front eye/brow band) -> black
        float glassesY = smoothstep(0.852, 0.860, normY) * (1.0 - smoothstep(0.874, 0.882, normY));
        float glassesX = 1.0 - smoothstep(0.14, 0.20, absX);
        float glassesZ = smoothstep(0.06, 0.11, vSculptPos.z);
        float glassesMask = clamp(glassesY * glassesX * glassesZ, 0.0, 1.0);

        // Posing trunks zone (V-shape around hips: 0.46 to 0.54)
        float vHipCenter = 0.485 + absX * 0.105;
        float trunkBand = smoothstep(vHipCenter - 0.036, vHipCenter - 0.022, normY)
                        * (1.0 - smoothstep(vHipCenter + 0.022, vHipCenter + 0.036, normY));
        float hipWidthMask = 1.0 - smoothstep(0.28, 0.39, absX);
        float trunkMask = clamp(trunkBand * hipWidthMask, 0.0, 1.0);
        vec3 trunkColor = vec3(0.067, 0.067, 0.075); // #111113

        vec3 zonedColor = mix(skinColor, hairColor, max(hairMask, glassesMask));
        zonedColor = mix(zonedColor, trunkColor, trunkMask);
        diffuseColor.rgb = zonedColor;`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        float rNormY = clamp((vSculptPos.y - uMinY) / max(uMaxY - uMinY, 0.001), 0.0, 1.0);
        float rAbsX = abs(vSculptPos.x - uCenterX) / max(uHalfWidth, 0.001);
        float rHair = smoothstep(0.905, 0.922, rNormY);
        float rVHip = 0.485 + rAbsX * 0.105;
        float rTrunk = smoothstep(rVHip - 0.036, rVHip - 0.022, rNormY)
                     * (1.0 - smoothstep(rVHip + 0.022, rVHip + 0.036, rNormY))
                     * (1.0 - smoothstep(0.28, 0.39, rAbsX));
        roughnessFactor = mix(roughnessFactor, 0.65, rHair);
        roughnessFactor = mix(roughnessFactor, 0.75, clamp(rTrunk, 0.0, 1.0));`
      );
  };

  mat.customProgramCacheKey = () =>
    `stage-tan-${minY.toFixed(2)}-${maxY.toFixed(2)}`;
  return mat;
}

/**
 * Loads /models/hau-posing.glb, bakes upright world geometry for exact Y-up coordinates,
 * and applies either zoned Stage Tan shader or Obsidian Marble material.
 */
function GltfPosingModel({
  materialMode,
  theme = "dark",
  scrollProgressRef,
}: {
  materialMode: ModelMaterialMode;
  theme?: "dark" | "light";
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF("/models/hau-posing.glb");

  const { meshes, stageTanMat, obsidianMat } = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    // Compute overall bounding box in upright world space
    const rawBox = new THREE.Box3().setFromObject(clone);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);

    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
    const scale = 2.48 / maxDim;

    const bakedMeshes: THREE.BufferGeometry[] = [];
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const geom = mesh.geometry.clone();
        geom.applyMatrix4(mesh.matrixWorld);
        geom.translate(-rawCenter.x, -rawBox.min.y, -rawCenter.z);
        geom.scale(scale, scale, scale);
        geom.translate(0, -1.08, 0);
        geom.computeVertexNormals();
        geom.computeBoundingBox();
        bakedMeshes.push(geom);
      }
    });

    const finalBox = new THREE.Box3();
    bakedMeshes.forEach((g) => {
      if (g.boundingBox) finalBox.union(g.boundingBox);
    });

    const minY = finalBox.min.y;
    const maxY = finalBox.max.y;
    const centerX = (finalBox.min.x + finalBox.max.x) * 0.5;
    const halfWidth = Math.max((finalBox.max.x - finalBox.min.x) * 0.5, 0.25);

    const tan = createStageTanMaterial(minY, maxY, centerX, halfWidth);
    const marble = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#181b1a"),
      roughness: 0.28,
      metalness: 0.45,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 1,
    });

    return { meshes: bakedMeshes, stageTanMat: tan, obsidianMat: marble };
  }, [scene]);

  useEffect(() => {
    return () => {
      meshes.forEach((g) => g.dispose());
      stageTanMat.dispose();
      obsidianMat.dispose();
    };
  }, [meshes, stageTanMat, obsidianMat]);

  // In Light Mode, always force Obsidian (black) material — never Stage Tan brown
  const activeMat =
    theme === "light" || materialMode === "obsidian-marble"
      ? obsidianMat
      : stageTanMat;
  const pedestalGroupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const rawMorph = stageMorphBridge.morphAmount;
    const smoothMorph = rawMorph * rawMorph * (3 - 2 * rawMorph);
    // Keep 3D mesh 100% solid (opacity = 1) outside the 2D morph to avoid alpha-sorting see-through artifacts
    const targetOpacity = THREE.MathUtils.clamp(1 - smoothMorph, 0, 1);
    const pedestalTargetOpacity = THREE.MathUtils.clamp(1 - smoothMorph * 1.65, 0, 1);

    stageTanMat.opacity = THREE.MathUtils.damp(stageTanMat.opacity, targetOpacity, 18, dt);
    obsidianMat.opacity = THREE.MathUtils.damp(obsidianMat.opacity, targetOpacity, 18, dt);
    stageTanMat.transparent = stageTanMat.opacity < 0.99;
    obsidianMat.transparent = obsidianMat.opacity < 0.99;
    stageTanMat.depthWrite = stageTanMat.opacity > 0.5;
    obsidianMat.depthWrite = obsidianMat.opacity > 0.5;

    if (pedestalGroupRef.current) {
      pedestalGroupRef.current.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (m) {
            m.opacity = THREE.MathUtils.damp(m.opacity, pedestalTargetOpacity, 20, dt);
            m.transparent = m.opacity < 0.99;
            m.depthWrite = m.opacity > 0.5;
          }
        }
      });
    }
  });

  return (
    <group>
      {meshes.map((geom, idx) => (
        <mesh
          key={idx}
          geometry={geom}
          material={activeMat}
          castShadow
          receiveShadow
        />
      ))}

      {/* Marble Pedestal (adapts to Light/Dark theme) */}
      <group ref={pedestalGroupRef} position={[0, -1.45, 0]}>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.18, 48]} />
          <meshStandardMaterial
            color={theme === "light" ? "#E2E8F0" : "#181B1A"}
            metalness={theme === "light" ? 0.15 : 0.35}
            roughness={0.6}
          />
        </mesh>
        <mesh position={[0, 0, 0]} receiveShadow>
          <cylinderGeometry args={[0.88, 0.96, 0.36, 48]} />
          <meshStandardMaterial
            color={theme === "light" ? "#CBD5E1" : "#0F1110"}
            metalness={0.15}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.06, 0.014, 16, 64]} />
          <meshStandardMaterial
            color={theme === "light" ? "#94A3B8" : "#D1D5DB"}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Fallback procedural sculpted bodybuilding anatomy + Olympic barbell.
 */
function ProceduralBodybuildingSculpture() {
  return (
    <group position={[0, -0.15, 0]}>
      <group position={[0, -1.45, 0]}>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.18, 48]} />
          <meshStandardMaterial color="#181B1A" metalness={0.35} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0]} receiveShadow>
          <cylinderGeometry args={[0.88, 0.96, 0.36, 48]} />
          <meshStandardMaterial color="#0F1110" metalness={0.2} roughness={0.8} />
        </mesh>
      </group>
      <mesh position={[0, 0.2, 0]} castShadow>
        <capsuleGeometry args={[0.38, 1.4, 16, 32]} />
        <meshPhysicalMaterial
          color="#9c5a32"
          roughness={0.38}
          metalness={0.12}
          clearcoat={0.3}
        />
      </mesh>
    </group>
  );
}

/**
 * Silver-white ThreeUI dust particle field.
 */
function SilverParticleField({
  scrollProgressRef,
  theme = "dark",
  count = 1500,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  theme?: "dark" | "light";
  count?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const white = new THREE.Color("#FFFFFF");
    const silver = new THREE.Color("#9CA3AF");

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.346) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const radius = 2.8 + r1 * 6.4;
      const theta = r2 * Math.PI * 2;
      const phi = Math.acos(2 * r3 - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      pos[i * 3 + 2] = radius * Math.cos(phi);

      const c = r1 > 0.6 ? white : silver;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    pts.rotation.y += dt * 0.04;
    pts.rotation.x = THREE.MathUtils.lerp(pts.rotation.x, state.pointer.y * 0.1, 0.04);
    pts.rotation.z = THREE.MathUtils.lerp(pts.rotation.z, -state.pointer.x * 0.08, 0.04);

    const targetScale = p > 0.68 ? THREE.MathUtils.lerp(1, 0.78, (p - 0.68) / 0.32) : 1;
    pts.scale.setScalar(THREE.MathUtils.lerp(pts.scale.x, targetScale, 0.05));
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.026}
        vertexColors
        color={theme === "light" ? "#64748B" : "#FFFFFF"}
        transparent
        opacity={theme === "light" ? 0.35 : 0.65}
        sizeAttenuation
        depthWrite={false}
        blending={theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Steady, one-directional scroll choreography:
 * Model stays centered on stage, gently rotating from -0.3 to +0.35 rad
 * as camera smoothly moves closer to highlight muscle definition.
 */
function ScrollChoreographyRig({
  scrollProgressRef,
  materialMode,
  theme = "dark",
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  materialMode: ModelMaterialMode;
  theme?: "dark" | "light";
}) {
  const modelGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const baseRotY = THREE.MathUtils.lerp(-0.3, 0.35, p);
    let targetCamZ = THREE.MathUtils.lerp(5.6, 4.2, p);
    let targetCamY = THREE.MathUtils.lerp(0.15, 0.28, p);

    const rawMorph = stageMorphBridge.morphAmount;
    const morph = rawMorph * rawMorph * (3 - 2 * rawMorph);
    const card = stageMorphBridge.cardMetrics;
    let targetX = 0;
    let targetY = -0.08;
    let targetScale = 1;
    let targetRotY = baseRotY + state.pointer.x * 0.12;

    // 2.2s Hero Showcase Turnaround Animation when clicking "Trang chủ"
    if (stageMorphBridge.homeShowcaseStartTime !== null) {
      const elapsedSec =
        (performance.now() - stageMorphBridge.homeShowcaseStartTime) / 1000;
      const duration = 2.2;
      if (elapsedSec >= duration) {
        stageMorphBridge.homeShowcaseStartTime = null;
        // Wrap rotation.y modulo 2*PI so it never spins backward after finishing
        if (modelGroupRef.current) {
          modelGroupRef.current.rotation.y -= Math.PI * 2;
        }
      } else {
        const u = Math.max(0, elapsedSec / duration);
        const easeInOut =
          u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const bellEnv = Math.sin(u * Math.PI);

        // Full 360deg heroic turntable spin returning cleanly to resting angle
        targetRotY += easeInOut * Math.PI * 2;
        // Subtle levitation & camera push-in returning back to rest
        targetY += bellEnv * 0.14;
        targetScale += bellEnv * 0.08;
        targetCamZ -= bellEnv * 1.15;
        targetCamY += bellEnv * 0.24;
      }
    }

    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      targetCamZ,
      14,
      dt
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetCamY,
      14,
      dt
    );

    if (morph > 0.005 && card) {
      const fovRad = (42 * Math.PI) / 180;
      const visH = 2 * Math.tan(fovRad / 2) * state.camera.position.z;
      const aspect = state.size.width / Math.max(state.size.height, 1);
      const visW = visH * aspect;

      const cardWorldX = (card.normX - 0.5) * visW;
      const cardWorldY = -(card.normY - 0.5) * visH + state.camera.position.y - 0.04;
      // Scale 3D athlete up cleanly to match the zoomed-in 2D stage figure
      const cardScale = THREE.MathUtils.clamp((card.normHeight * visH) / 2.05, 0.85, 1.32);

      targetX = THREE.MathUtils.lerp(0, cardWorldX, morph);
      targetY = THREE.MathUtils.lerp(-0.08, cardWorldY, morph);
      targetScale = THREE.MathUtils.lerp(1, cardScale, morph);
      targetRotY = THREE.MathUtils.lerp(targetRotY, 0, morph);
    }

    if (modelGroupRef.current) {
      modelGroupRef.current.position.x = THREE.MathUtils.damp(
        modelGroupRef.current.position.x,
        targetX,
        18,
        dt
      );
      modelGroupRef.current.position.y = THREE.MathUtils.damp(
        modelGroupRef.current.position.y,
        targetY,
        18,
        dt
      );
      const nextScale = THREE.MathUtils.damp(
        modelGroupRef.current.scale.x,
        targetScale,
        18,
        dt
      );
      modelGroupRef.current.scale.setScalar(nextScale);
      modelGroupRef.current.rotation.y = THREE.MathUtils.damp(
        modelGroupRef.current.rotation.y,
        targetRotY,
        14,
        dt
      );
      modelGroupRef.current.rotation.x = THREE.MathUtils.damp(
        modelGroupRef.current.rotation.x,
        state.pointer.y * 0.06 * (1 - morph),
        12,
        dt
      );
    }
  });

  return (
    <group ref={modelGroupRef} position={[0, -0.08, 0]}>
      <ModelErrorBoundary fallback={<ProceduralBodybuildingSculpture />}>
        <Suspense fallback={<ProceduralBodybuildingSculpture />}>
          <GltfPosingModel
            materialMode={materialMode}
            theme={theme}
            scrollProgressRef={scrollProgressRef}
          />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}

export function Hero3DScene({
  enabled,
  materialMode = "stage-tan",
  theme = "dark",
}: {
  enabled: boolean;
  materialMode?: ModelMaterialMode;
  theme?: "dark" | "light";
}) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const { scrollYProgress } = useScroll();
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      scrollProgressRef.current = latest;
    });
  }, [scrollYProgress]);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    const onVisibility = () => {
      setIsVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (!enabled || !webglSupported) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 ${
          theme === "light"
            ? "bg-gradient-to-b from-[#FFFFFF] to-[#F1F5F9]"
            : "bg-gradient-to-b from-[#141615] to-[#0D0F0E]"
        }`}
      />
    );
  }

  const bgHex = theme === "light" ? "#F8FAFC" : "#0D0F0E";
  const gridMain = theme === "light" ? "#CBD5E1" : "#374151";
  const gridSub = theme === "light" ? "#E2E8F0" : "#1F2937";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.15, 5.6], fov: 42 }}
        frameloop={isVisible ? "always" : "demand"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: theme === "light" ? 1.05 : 0.95,
        }}
      >
        <color attach="background" args={[bgHex]} />
        <fog attach="fog" args={[bgHex, theme === "light" ? 5.5 : 7, theme === "light" ? 13 : 16]} />
        <ambientLight intensity={theme === "light" ? 0.55 : 0} />

        {/* High-Contrast Stage Studio Lighting */}
        {/* 1. Overhead Front Key Light casting deep muscle shadows */}
        <directionalLight
          position={[0, 8, 4]}
          color="#fff5eb"
          intensity={theme === "light" ? 1.65 : 2.8}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0005}
        />

        {/* 2. Dual Side Rim Lights separating delts, arms & calves from backdrop */}
        <directionalLight position={[-5, 4, -3]} color="#e2e8f0" intensity={theme === "light" ? 1.1 : 2.2} />
        <directionalLight position={[5, 4, -3]} color="#e2e8f0" intensity={theme === "light" ? 1.1 : 2.2} />

        {/* 3. Subtle Front Fill Light preserving downward face detail */}
        <pointLight position={[0, 1, 5]} color="#fde68a" intensity={theme === "light" ? 0.95 : 0.4} />

        {/* Subtle Wireframe Spatial Coordinate Grid Floor */}
        <gridHelper
          args={[24, 32, gridMain, gridSub]}
          position={[0, -1.65, 0]}
        />

        <ScrollChoreographyRig
          scrollProgressRef={scrollProgressRef}
          materialMode={materialMode}
          theme={theme}
        />
        <SilverParticleField
          scrollProgressRef={scrollProgressRef}
          theme={theme}
          count={1500}
        />
      </Canvas>
      {theme === "light" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#F8FAFC]/30"
        />
      )}
    </div>
  );
}
