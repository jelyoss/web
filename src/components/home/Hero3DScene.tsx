"use client";

import React, {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { FOCUS_STAGES, FOCUS_STAGE_IDS } from "./Focus3DData";

const MODEL_PATH = "/models/hau-posing.glb";

// Preload the original static GLB model at module scope immediately
useGLTF.preload(MODEL_PATH);

export type ModelMaterialMode = "stage-tan" | "obsidian-marble";

type BreathUniforms = {
  uBreath: { value: number };
};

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
 * Shared GPU vertex deformation snippet for organic chest & shoulder breathing (60%–80% Y height).
 * Runs purely on GPU vertex shader so 480k-vertex mesh breathes smoothly at 60fps with 0ms CPU overhead.
 */
const BREATHING_VERTEX_COMMON = `
  #include <common>
  uniform float uMinY;
  uniform float uMaxY;
  uniform float uBreath;
  varying vec3 vSculptPos;
  varying vec3 vSculptNorm;
`;

const BREATHING_VERTEX_BEGIN = `
  #include <begin_vertex>
  vSculptPos = position;
  vSculptNorm = normal;
  float vNormY = clamp((position.y - uMinY) / max(uMaxY - uMinY, 0.001), 0.0, 1.0);
  // Smooth organic chest & ribcage mask spanning ~60%–80% of statue height
  float chestMask = smoothstep(0.54, 0.65, vNormY) * (1.0 - smoothstep(0.76, 0.86, vNormY));
  // Subtle shoulder/trap rise coupled with inhale
  float shoulderRise = smoothstep(0.60, 0.78, vNormY) * (1.0 - smoothstep(0.85, 0.95, vNormY));
  transformed.x += normal.x * (0.011 * chestMask * uBreath);
  transformed.y += (0.014 * shoulderRise * uBreath);
  transformed.z += normal.z * (0.015 * chestMask * uBreath);
`;

/**
 * Stage Tan physical material with zoned hair, V-trunks, warm muscle-crevice skin,
 * and GPU-driven chest/shoulder breathing deformation.
 */
function createStageTanMaterial(
  minY: number,
  maxY: number,
  centerX: number,
  halfWidth: number,
  sharedUniforms: BreathUniforms
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#b87344"),
    roughness: 0.4,
    metalness: 0.1,
    clearcoat: 0.38,
    clearcoatRoughness: 0.28,
    transparent: true,
    opacity: 1,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMinY = { value: minY };
    shader.uniforms.uMaxY = { value: maxY };
    shader.uniforms.uCenterX = { value: centerX };
    shader.uniforms.uHalfWidth = { value: halfWidth };
    shader.uniforms.uBreath = sharedUniforms.uBreath;

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", BREATHING_VERTEX_COMMON)
      .replace("#include <begin_vertex>", BREATHING_VERTEX_BEGIN);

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

        // Deep warm Stage Tan with directional muscle-groove shadow modulation
        vec3 tanHighlight = vec3(0.545, 0.290, 0.141); // #8b4a24
        vec3 tanShadow    = vec3(0.231, 0.114, 0.051); // #3b1d0d
        float upwardCrevice = clamp(vSculptNorm.y * 0.45 + 0.55, 0.0, 1.0);
        float frontFacing = clamp(abs(vSculptNorm.z) * 0.65 + 0.35, 0.0, 1.0);
        float skinFactor = clamp(upwardCrevice * 0.65 + frontFacing * 0.35, 0.0, 1.0);
        vec3 skinColor = mix(tanShadow, tanHighlight, skinFactor);

        // Hair zone (normalizedY > 0.91)
        float hairMask = smoothstep(0.905, 0.922, normY);
        vec3 hairColor = vec3(0.078, 0.078, 0.086);

        // Glasses zone on front brow band -> black
        float glassesY = smoothstep(0.852, 0.860, normY) * (1.0 - smoothstep(0.874, 0.882, normY));
        float glassesX = 1.0 - smoothstep(0.14, 0.20, absX);
        float glassesZ = smoothstep(0.06, 0.11, vSculptPos.z);
        float glassesMask = clamp(glassesY * glassesX * glassesZ, 0.0, 1.0);

        // V-shaped posing trunks (0.46 to 0.54)
        float vHipCenter = 0.485 + absX * 0.105;
        float trunkBand = smoothstep(vHipCenter - 0.036, vHipCenter - 0.022, normY)
                        * (1.0 - smoothstep(vHipCenter + 0.022, vHipCenter + 0.036, normY));
        float hipWidthMask = 1.0 - smoothstep(0.28, 0.39, absX);
        float trunkMask = clamp(trunkBand * hipWidthMask, 0.0, 1.0);
        vec3 trunkColor = vec3(0.067, 0.067, 0.075);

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
    `stage-tan-breath-${minY.toFixed(2)}-${maxY.toFixed(2)}`;
  return mat;
}

/**
 * Obsidian Marble physical material with identical GPU chest/shoulder breathing deformation.
 */
function createObsidianMaterial(
  minY: number,
  maxY: number,
  sharedUniforms: BreathUniforms
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#181b1a"),
    roughness: 0.26,
    metalness: 0.48,
    clearcoat: 0.54,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 1,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMinY = { value: minY };
    shader.uniforms.uMaxY = { value: maxY };
    shader.uniforms.uBreath = sharedUniforms.uBreath;

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", BREATHING_VERTEX_COMMON)
      .replace("#include <begin_vertex>", BREATHING_VERTEX_BEGIN);
  };

  mat.customProgramCacheKey = () =>
    `obsidian-breath-${minY.toFixed(2)}-${maxY.toFixed(2)}`;
  return mat;
}

/**
 * Original static mesh loader (/models/hau-posing.glb):
 * - Smooth spring fade-in + scale (0.96 -> 1) after shader compile
 * - GPU Y-zoned chest/shoulder breathing on a 4.5s natural cycle
 * - Subtle organic micro-sway weight shift
 */
function GltfPosingModel({
  materialMode,
  theme = "dark",
  onReady,
  reducedMotion = false,
}: {
  materialMode: ModelMaterialMode;
  theme?: "dark" | "light";
  onReady?: () => void;
  reducedMotion?: boolean;
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const athleteGroupRef = useRef<THREE.Group>(null);
  const entranceRef = useRef({
    opacity: reducedMotion ? 1 : 0,
    scale: reducedMotion ? 1 : 0.96,
    scaleVelocity: 0,
    yOffset: reducedMotion ? 0 : -0.04,
    yVelocity: 0,
    framesReady: 0,
    notified: false,
  });

  const { meshes, stageTanMat, obsidianMat, breathUniforms } = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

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

    const uniforms: BreathUniforms = { uBreath: { value: 0 } };
    const tan = createStageTanMaterial(minY, maxY, centerX, halfWidth, uniforms);
    tan.opacity = reducedMotion ? 1 : 0;
    tan.transparent = !reducedMotion;

    const marble = createObsidianMaterial(minY, maxY, uniforms);
    marble.opacity = reducedMotion ? 1 : 0;
    marble.transparent = !reducedMotion;

    return {
      meshes: bakedMeshes,
      stageTanMat: tan,
      obsidianMat: marble,
      breathUniforms: uniforms,
    };
  }, [scene, reducedMotion]);

  const matsRef = useRef<{
    stageTan: THREE.MeshPhysicalMaterial;
    obsidian: THREE.MeshPhysicalMaterial;
    breathUniforms: BreathUniforms;
  } | null>(null);

  useEffect(() => {
    matsRef.current = {
      stageTan: stageTanMat,
      obsidian: obsidianMat,
      breathUniforms,
    };
    return () => {
      matsRef.current = null;
      meshes.forEach((g) => g.dispose());
      stageTanMat.dispose();
      obsidianMat.dispose();
    };
  }, [meshes, stageTanMat, obsidianMat, breathUniforms]);

  // In Light Mode, always force Obsidian (black) material
  const activeMat =
    theme === "light" || materialMode === "obsidian-marble"
      ? obsidianMat
      : stageTanMat;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ent = entranceRef.current;

    if (ent.framesReady < 2) {
      ent.framesReady += 1;
      if (ent.framesReady === 2 && !ent.notified) {
        ent.notified = true;
        onReady?.();
      }
    }

    if (!reducedMotion && ent.framesReady >= 2) {
      const stiffness = 155;
      const damping = 19;
      const scaleForce = (1 - ent.scale) * stiffness - ent.scaleVelocity * damping;
      ent.scaleVelocity += scaleForce * dt;
      ent.scale += ent.scaleVelocity * dt;

      const yForce = (0 - ent.yOffset) * 140 - ent.yVelocity * 19;
      ent.yVelocity += yForce * dt;
      ent.yOffset += ent.yVelocity * dt;

      ent.opacity = THREE.MathUtils.damp(ent.opacity, 1, 7, dt);
      if (ent.opacity > 0.996) ent.opacity = 1;
    } else if (reducedMotion) {
      ent.opacity = 1;
      ent.scale = 1;
      ent.yOffset = 0;
    }

    const t = state.clock.elapsedTime;
    // 4.5-second organic breathing cycle (2*PI / 4.5 = 1.396 rad/s)
    const breathWave = reducedMotion ? 0 : Math.sin((t * Math.PI * 2) / 4.5);

    // Subtle organic micro-sway weight shift
    const swayX = reducedMotion ? 0 : Math.sin(t * 0.68) * 0.014;
    const swayRotZ = reducedMotion ? 0 : Math.sin(t * 0.68 + 0.45) * 0.011;

    if (athleteGroupRef.current) {
      athleteGroupRef.current.position.x = swayX;
      athleteGroupRef.current.position.y = ent.yOffset + breathWave * 0.008;
      athleteGroupRef.current.rotation.z = swayRotZ;
      athleteGroupRef.current.scale.setScalar(ent.scale);
    }

    const mats = matsRef.current;
    if (mats) {
      mats.breathUniforms.uBreath.value = breathWave;
      mats.stageTan.opacity = ent.opacity;
      mats.obsidian.opacity = ent.opacity;
      mats.stageTan.transparent = ent.opacity < 0.99;
      mats.obsidian.transparent = ent.opacity < 0.99;
      mats.stageTan.depthWrite = ent.opacity > 0.5;
      mats.obsidian.depthWrite = ent.opacity > 0.5;
    }
  });

  return (
    <group>
      <group ref={athleteGroupRef} scale={reducedMotion ? 1 : 0.96}>
        {meshes.map((geom, idx) => (
          <mesh
            key={idx}
            geometry={geom}
            material={activeMat}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* Marble Pedestal (adapts to Light/Dark theme) */}
      <group position={[0, -1.45, 0]}>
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
 * Refined loading fallback (zero brown capsule placeholder):
 * Marble pedestal + subtle breathing radial halo + ultra-fine wireframe rings.
 */
function SculptureLoadingAura({
  theme = "dark",
  reducedMotion = false,
}: {
  theme?: "dark" | "light";
  reducedMotion?: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.45;
      outerRingRef.current.scale.setScalar(1 + Math.sin(t * 2.1) * 0.03);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * 0.65;
      innerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 1.4) * 0.14;
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity =
        (theme === "light" ? 0.14 : 0.22) + Math.sin(t * 2.4) * 0.06;
    }
  });

  const glowColor = theme === "light" ? "#64748B" : "#E5E7EB";
  const accentRingColor = theme === "light" ? "#94A3B8" : "#D1D5DB";

  return (
    <group>
      <mesh position={[0, -0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 1.04, 64]} />
        <meshBasicMaterial
          ref={haloMatRef}
          color={glowColor}
          transparent
          opacity={theme === "light" ? 0.14 : 0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={outerRingRef} position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.0055, 12, 96]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={theme === "light" ? 0.28 : 0.36}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={innerRingRef} position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.0045, 12, 72]} />
        <meshBasicMaterial
          color={accentRingColor}
          transparent
          opacity={theme === "light" ? 0.22 : 0.3}
          depthWrite={false}
        />
      </mesh>

      <group position={[0, -1.45, 0]}>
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
 * Minimalist progress ring + Thinking Sphere while GLB streams & compiles.
 */
function Hero3DLoadingOverlay({
  isReady,
  theme,
}: {
  isReady: boolean;
  theme: "dark" | "light";
}) {
  const { progress } = useProgress();
  const clamped = Math.min(100, Math.max(8, Math.round(progress || 12)));
  const r = 11;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  return (
    <AnimatePresence>
      {!isReady && (
        <motion.div
          key="hero-3d-loader"
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.92 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="pointer-events-none fixed bottom-7 left-1/2 z-20 -translate-x-1/2"
        >
          <div
            className={`flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-md ${
              theme === "light"
                ? "border-slate-300/70 bg-white/80 text-slate-700 shadow-sm"
                : "border-white/15 bg-[#141615]/80 text-[#D1D5DB] shadow-xl"
            }`}
          >
            <div className="relative flex h-7 w-7 items-center justify-center">
              <svg viewBox="0 0 28 28" className="h-7 w-7 -rotate-90" aria-hidden="true">
                <circle
                  cx="14"
                  cy="14"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.16"
                  strokeWidth="1.5"
                />
                <circle
                  cx="14"
                  cy="14"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-200 ease-out"
                />
              </svg>
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.82, 1.18, 0.82], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute h-2 w-2 rounded-full bg-current shadow-[0_0_8px_currentColor]"
              />
            </div>

            <span className="font-numeric text-[11px] font-medium tracking-wider uppercase">
              3D Stage · {clamped}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * 3-Point Physique Studio Lighting:
 * - 45° Overhead Key Light carving deep shadows across pecs, abs & delts
 * - Dynamic Rear Rim Light sweeping muscle outlines with pointer & boosting intensity on Stage 2 Biceps/Delts close-up
 * - Subtle Front Fill preserving crisp anatomical separation
 */
function StagePhysiqueLighting({
  theme,
  pointerRef,
  runwayProgressRef,
  reducedMotion,
}: {
  theme: "dark" | "light";
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  runwayProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const dynamicRimRef = useRef<THREE.DirectionalLight>(null);
  const counterRimRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpFactor = 1 - Math.exp(-3.1 * dt); // smooth ~0.05/frame
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;
    const p = runwayProgressRef.current;

    // Emphasize crisp Rim Light highlight during Focus 01 (Biceps/Delts, s≈1) and Focus 02 (Back/Lats, s≈2)
    const upperSculptFocus =
      THREE.MathUtils.smoothstep(p, 0.45, 1.0) *
      (1 - THREE.MathUtils.smoothstep(p, 2.35, 3.05));

    if (dynamicRimRef.current) {
      const targetX = THREE.MathUtils.lerp(-4.2, -2.5, upperSculptFocus) + px * 5.2;
      const targetY = THREE.MathUtils.lerp(3.4, 2.55, upperSculptFocus) + py * 1.4;
      const baseIntensity = theme === "light" ? 1.65 : 3.2;
      const targetIntensity = baseIntensity * (1 + upperSculptFocus * 0.48);

      dynamicRimRef.current.position.x = THREE.MathUtils.lerp(
        dynamicRimRef.current.position.x,
        targetX,
        lerpFactor
      );
      dynamicRimRef.current.position.y = THREE.MathUtils.lerp(
        dynamicRimRef.current.position.y,
        targetY,
        lerpFactor
      );
      dynamicRimRef.current.intensity = THREE.MathUtils.lerp(
        dynamicRimRef.current.intensity,
        targetIntensity,
        lerpFactor
      );
    }

    if (counterRimRef.current) {
      const targetX = 4.5 - px * 2.2;
      const targetY = 2.8 - py * 0.8;
      counterRimRef.current.position.x = THREE.MathUtils.lerp(
        counterRimRef.current.position.x,
        targetX,
        lerpFactor
      );
      counterRimRef.current.position.y = THREE.MathUtils.lerp(
        counterRimRef.current.position.y,
        targetY,
        lerpFactor
      );
    }
  });

  return (
    <>
      <ambientLight intensity={theme === "light" ? 0.48 : 0.06} />

      {/* 1. Key Light 45° overhead front-right */}
      <directionalLight
        position={[3.8, 5.8, 4.2]}
        color="#fff6ec"
        intensity={theme === "light" ? 1.85 : 3.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      {/* 2. Dynamic Rear Rim Light sweeping delts, biceps & lats */}
      <directionalLight
        ref={dynamicRimRef}
        position={[-4.2, 3.4, -3.5]}
        color={theme === "light" ? "#f8fafc" : "#f1f5f9"}
        intensity={theme === "light" ? 1.65 : 3.2}
      />

      {/* Secondary Counter-Rim for crisp silhouette separation */}
      <directionalLight
        ref={counterRimRef}
        position={[4.5, 2.8, -3.2]}
        color={theme === "light" ? "#e2e8f0" : "#fde68a"}
        intensity={theme === "light" ? 0.95 : 1.75}
      />

      {/* 3. Subtle Front Fill */}
      <pointLight
        position={[-1.4, 1.1, 4.8]}
        color="#fef3c7"
        intensity={theme === "light" ? 0.85 : 0.45}
      />
    </>
  );
}

/**
 * Silver-white ambient particle field with slow parallax drift.
 */
function SilverParticleField({
  theme = "dark",
  pointerRef,
  reducedMotion = false,
  count = 1000,
}: {
  theme?: "dark" | "light";
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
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

      const radius = 3.0 + r1 * 6.2;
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

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    pts.rotation.y += dt * 0.022;
    pts.rotation.x = THREE.MathUtils.lerp(pts.rotation.x, pointerRef.current.y * 0.05, 0.04);
    pts.rotation.z = THREE.MathUtils.lerp(pts.rotation.z, -pointerRef.current.x * 0.04, 0.04);
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.024}
        vertexColors
        color={theme === "light" ? "#64748B" : "#FFFFFF"}
        transparent
        opacity={theme === "light" ? 0.3 : 0.56}
        sizeAttenuation
        depthWrite={false}
        blending={theme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

// Reusable scratch vectors (zero per-frame GC allocation)
const SCRATCH_CAM = new THREE.Vector3();
const SCRATCH_TARGET = new THREE.Vector3();
const SCRATCH_PROJ = new THREE.Vector3();

interface CameraPose {
  camX: number;
  camY: number;
  camZ: number;
  tgtX: number;
  tgtY: number;
  rotY: number;
}

function getStagePose(stageIdx: number, isDesktopWide: boolean): CameraPose {
  const deg = Math.PI / 180;
  switch (stageIdx) {
    case 0:
      // Stage 0 — Hero full-body front 3/4 stance (-6°)
      return {
        camX: 0.0,
        camY: 0.16,
        camZ: 5.55,
        tgtX: 0.0,
        tgtY: -0.04,
        rotY: -6 * deg,
      };
    case 1:
      // Focus 01 — Bắp tay & Cầu vai (+20° 3/4 angle)
      return {
        camX: isDesktopWide ? 0.36 : 0.22,
        camY: isDesktopWide ? 0.72 : 0.68,
        camZ: isDesktopWide ? 2.45 : 2.74,
        tgtX: isDesktopWide ? -0.34 : 0.0,
        tgtY: isDesktopWide ? 0.68 : 0.64,
        rotY: 20 * deg,
      };
    case 2:
      // Focus 02 — Lưng & Xô (rotated ~180° back view, zoomed onto lats & upper back)
      return {
        camX: isDesktopWide ? 0.18 : 0.06,
        camY: isDesktopWide ? 0.62 : 0.60,
        camZ: isDesktopWide ? 2.65 : 2.92,
        tgtX: isDesktopWide ? -0.34 : 0.0,
        tgtY: isDesktopWide ? 0.56 : 0.56,
        rotY: 178 * deg,
      };
    case 3:
      // Focus 03 — Cơ bụng (rotated back to front +4°, lowered onto core/abs)
      return {
        camX: isDesktopWide ? 0.06 : 0.04,
        camY: isDesktopWide ? 0.24 : 0.26,
        camZ: isDesktopWide ? 3.15 : 2.98,
        tgtX: isDesktopWide ? -0.36 : 0.0,
        tgtY: isDesktopWide ? 0.22 : 0.24,
        rotY: 4 * deg,
      };
    default:
      // Focus 04 — Cơ chân (lowered camera zooming onto quads & calves, -12° heroic stance)
      return {
        camX: isDesktopWide ? 0.12 : 0.05,
        camY: isDesktopWide ? -0.44 : -0.42,
        camZ: isDesktopWide ? 3.05 : 3.26,
        tgtX: isDesktopWide ? -0.34 : 0.0,
        tgtY: isDesktopWide ? -0.50 : -0.48,
        rotY: -12 * deg,
      };
  }
}

/**
 * 5-Stage DOM-Anchored Scroll Camera Choreography + Constrained OrbitControls:
 * - Stage 0 (0.0): Hero full-body front 3/4 stance (-6°)
 * - Stage 1 (1.0): Focus 01 — Bắp tay & Vai (+20° close-up)
 * - Stage 2 (2.0): Focus 02 — Lưng & Xô (+178° back showcase)
 * - Stage 3 (3.0): Focus 03 — Cơ bụng (+4° front core zoom)
 * - Stage 4 (4.0): Focus 04 — Cơ chân (-12° low-angle quads & calves)
 * - Exit (4.22 -> 4.92): Smooth fade-out to opacity 0 + visibility: hidden AFTER Focus 04
 */
function ChoreographyStageRig({
  runwayProgressRef,
  pointerRef,
  materialMode,
  theme = "dark",
  onModelReady,
  reducedMotion = false,
  orbitEnabled = true,
}: {
  runwayProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  materialMode: ModelMaterialMode;
  theme?: "dark" | "light";
  onModelReady?: () => void;
  reducedMotion?: boolean;
  orbitEnabled?: boolean;
}) {
  const modelGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isDraggingRef = useRef(false);
  const userOrbitedRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const smoothArrowRef = useRef<{ x: number; y: number; initialized: boolean }>({
    x: 0,
    y: 0,
    initialized: false,
  });

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleOrbitStart = useCallback(() => {
    isDraggingRef.current = true;
    userOrbitedRef.current = true;
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const handleOrbitEnd = useCallback(() => {
    isDraggingRef.current = false;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    // Elastic spring-back to choreographed angle 1.5s after user releases drag
    resetTimerRef.current = setTimeout(() => {
      userOrbitedRef.current = false;
    }, 1500);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Frame-rate independent smooth damping (~0.06/frame at 60fps for crisp 180° turn responsiveness)
    const lerpFactor = 1 - Math.exp(-3.6 * dt);
    const s = THREE.MathUtils.clamp(runwayProgressRef.current, 0, 5);
    const hasSideCard = state.size.width >= 768;
    const isMobileViewport = !hasSideCard;

    // Interpolate smoothly between adjacent stage poses (0..4) with calm plateau around each checkpoint
    const clampedStage = THREE.MathUtils.clamp(s, 0, 4);
    const idxA = Math.min(3, Math.floor(clampedStage));
    const idxB = Math.min(4, idxA + 1);
    const rawFrac = clampedStage - idxA;
    const blend = THREE.MathUtils.smoothstep(rawFrac, 0.08, 0.92);

    const poseA = getStagePose(idxA, hasSideCard);
    const poseB = getStagePose(idxB, hasSideCard);

    const baseCamX = THREE.MathUtils.lerp(poseA.camX, poseB.camX, blend);
    const baseCamY = THREE.MathUtils.lerp(poseA.camY, poseB.camY, blend);
    const baseCamZ = THREE.MathUtils.lerp(poseA.camZ, poseB.camZ, blend);
    const baseTgtX = THREE.MathUtils.lerp(poseA.tgtX, poseB.tgtX, blend);
    const baseTgtY = THREE.MathUtils.lerp(poseA.tgtY, poseB.tgtY, blend);
    const baseRotY = THREE.MathUtils.lerp(poseA.rotY, poseB.rotY, blend);

    // Subtle Cursor Parallax (dampened during close-ups so anatomy stays framed)
    const inFocusRatio = THREE.MathUtils.smoothstep(s, 0.3, 1.0);
    const parallaxScale = 1 - inFocusRatio * 0.5;
    const maxCursorYaw = ((10 * Math.PI) / 180) * parallaxScale;
    const maxCursorPitch = ((4.5 * Math.PI) / 180) * parallaxScale;
    const cursorYaw =
      reducedMotion || isDraggingRef.current
        ? 0
        : THREE.MathUtils.clamp(pointerRef.current.x * maxCursorYaw, -maxCursorYaw, maxCursorYaw);
    const cursorPitch =
      reducedMotion || isDraggingRef.current
        ? 0
        : THREE.MathUtils.clamp(-pointerRef.current.y * maxCursorPitch, -maxCursorPitch, maxCursorPitch);

    // Micro-sway organic yaw (~1°)
    const microYaw = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.52) * 0.017;

    if (modelGroupRef.current) {
      modelGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        modelGroupRef.current.rotation.y,
        baseRotY + cursorYaw + microYaw,
        lerpFactor
      );
      modelGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        modelGroupRef.current.rotation.x,
        cursorPitch,
        lerpFactor
      );
    }

    // Drive Camera & OrbitControls target smoothly (yield to user only while dragging / 1.5s grace window)
    if (!isDraggingRef.current && !userOrbitedRef.current) {
      SCRATCH_CAM.set(
        baseCamX + (reducedMotion ? 0 : pointerRef.current.x * 0.14 * parallaxScale),
        baseCamY + (reducedMotion ? 0 : pointerRef.current.y * 0.07 * parallaxScale),
        baseCamZ
      );
      SCRATCH_TARGET.set(baseTgtX, baseTgtY, 0);

      state.camera.position.lerp(SCRATCH_CAM, lerpFactor);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(SCRATCH_TARGET, lerpFactor);
        controlsRef.current.update();
      } else {
        state.camera.lookAt(SCRATCH_TARGET);
      }
    }

    // Both PC & Mobile: project live 3D muscle anchor onto the viewport white SVG callout arrow (0 React re-renders)
    if (modelGroupRef.current && s >= 0.55 && s <= 4.48) {
      const activeIdx = Math.min(4, Math.max(1, Math.round(s)));
      const stageCfg = FOCUS_STAGES[activeIdx - 1];
      const sourceEl = isMobileViewport
        ? document.getElementById("jelyos-focus-pill")
        : document.getElementById(`jelyos-focus-card-${stageCfg?.id ?? ""}`);
      const pathEl = document.getElementById("jelyos-focus-path");
      const originEl = document.getElementById("jelyos-focus-origin");
      const targetEl = document.getElementById("jelyos-focus-target");

      if (stageCfg && sourceEl && pathEl && targetEl) {
        const srcRect = sourceEl.getBoundingClientRect();
        if (srcRect.width > 0 && srcRect.height > 0) {
          modelGroupRef.current.updateWorldMatrix(true, false);
          SCRATCH_PROJ.set(
            stageCfg.anchor3D[0],
            stageCfg.anchor3D[1],
            stageCfg.anchor3D[2]
          );
          SCRATCH_PROJ.applyMatrix4(modelGroupRef.current.matrixWorld);
          SCRATCH_PROJ.project(state.camera);

          const vw = Math.max(state.size.width, 1);
          const vh = Math.max(state.size.height, 1);
          const rawTx = (SCRATCH_PROJ.x * 0.5 + 0.5) * vw;
          const rawTy = (-SCRATCH_PROJ.y * 0.5 + 0.5) * vh;

          const minX = isMobileViewport
            ? vw * 0.2
            : Math.max(srcRect.right + 56, vw * 0.46);
          const maxX = isMobileViewport ? vw * 0.8 : vw * 0.88;
          const minY = isMobileViewport ? vh * 0.28 : vh * 0.2;
          const maxY = isMobileViewport ? vh * 0.74 : vh * 0.8;

          const clampedTx = THREE.MathUtils.clamp(rawTx, minX, maxX);
          const clampedTy = THREE.MathUtils.clamp(rawTy, minY, maxY);

          const arrowState = smoothArrowRef.current;
          if (!arrowState.initialized) {
            arrowState.x = clampedTx;
            arrowState.y = clampedTy;
            arrowState.initialized = true;
          } else {
            const arrowLerp = 1 - Math.exp(-9 * dt);
            arrowState.x = THREE.MathUtils.lerp(arrowState.x, clampedTx, arrowLerp);
            arrowState.y = THREE.MathUtils.lerp(arrowState.y, clampedTy, arrowLerp);
          }

          if (isMobileViewport) {
            // Mobile: emerge directly from bottom center edge of rounded pill label
            const startX = srcRect.left + srcRect.width * 0.5;
            const startY = srcRect.bottom;
            const elbowY = startY + 18;

            const dx = arrowState.x - startX;
            const dy = arrowState.y - elbowY;
            const dist = Math.hypot(dx, dy) || 1;
            const endX = arrowState.x - (dx / dist) * 11;
            const endY = arrowState.y - (dy / dist) * 11;

            pathEl.setAttribute(
              "d",
              `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${startX.toFixed(1)} ${elbowY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`
            );
            originEl?.setAttribute("cx", startX.toFixed(1));
            originEl?.setAttribute("cy", startY.toFixed(1));
          } else {
            // Desktop: emerge directly from right border edge of active Focus Card -> straight to 3D muscle
            const startX = srcRect.right;
            const rawStartY = srcRect.top + srcRect.height * 0.42;
            const cardMinY = Math.max(srcRect.top + 32, 68);
            const cardMaxY = Math.min(srcRect.bottom - 32, vh - 68);
            const startY =
              cardMinY <= cardMaxY
                ? THREE.MathUtils.clamp(rawStartY, cardMinY, cardMaxY)
                : THREE.MathUtils.clamp(rawStartY, 68, vh - 68);
            const horizLead = THREE.MathUtils.clamp(
              (arrowState.x - startX) * 0.34,
              24,
              72
            );
            const elbowX = startX + horizLead;

            const dx = arrowState.x - elbowX;
            const dy = arrowState.y - startY;
            const dist = Math.hypot(dx, dy) || 1;
            const endX = arrowState.x - (dx / dist) * 11;
            const endY = arrowState.y - (dy / dist) * 11;

            pathEl.setAttribute(
              "d",
              `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${elbowX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`
            );
            originEl?.setAttribute("cx", startX.toFixed(1));
            originEl?.setAttribute("cy", startY.toFixed(1));
          }

          targetEl.setAttribute(
            "transform",
            `translate(${arrowState.x.toFixed(1)}, ${arrowState.y.toFixed(1)})`
          );
        }
      }
    } else if (smoothArrowRef.current.initialized) {
      smoothArrowRef.current.initialized = false;
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enabled={orbitEnabled}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.55}
        minAzimuthAngle={-Math.PI / 4}
        maxAzimuthAngle={Math.PI / 4}
        minPolarAngle={Math.PI / 2 - 0.16}
        maxPolarAngle={Math.PI / 2 + 0.12}
        onStart={handleOrbitStart}
        onEnd={handleOrbitEnd}
      />

      <group ref={modelGroupRef} position={[0, -0.08, 0]}>
        <ModelErrorBoundary
          fallback={
            <SculptureLoadingAura theme={theme} reducedMotion={reducedMotion} />
          }
        >
          <Suspense
            fallback={
              <SculptureLoadingAura theme={theme} reducedMotion={reducedMotion} />
            }
          >
            <GltfPosingModel
              materialMode={materialMode}
              theme={theme}
              onReady={onModelReady}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </ModelErrorBoundary>
      </group>
    </>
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
  const [webglSupported] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      return false;
    }
  });

  const [isVisibleTab, setIsVisibleTab] = useState(true);
  const [isModelReady, setIsModelReady] = useState(false);
  const [canvasOpacity, setCanvasOpacity] = useState(1);
  const [canvasHidden, setCanvasHidden] = useState(false);
  const [canOrbitInteract, setCanOrbitInteract] = useState(true);
  // Only desktop mouse users (fine pointer + hover, >= 1024px) may orbit the statue.
  // Phones & tablets never capture touches on the canvas so swipe-to-scroll always works.
  const [isFinePointerDesktop, setIsFinePointerDesktop] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const rawRunwayProgress = useMotionValue(0);
  const smoothRunwayProgress = useSpring(rawRunwayProgress, {
    stiffness: 105,
    damping: 32,
    mass: 1,
  });

  const runwayProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const handleModelReady = useCallback(() => {
    setIsModelReady(true);
  }, []);

  // Track pointer across window for silky cursor parallax & Rim Light sweeping
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      // Touch / pen drags are page scrolls, not cursor parallax — keep statue steady
      if (e.pointerType !== "mouse") return;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      pointerRef.current.x = (e.clientX / vw) * 2 - 1;
      pointerRef.current.y = -(e.clientY / vh) * 2 + 1;
    };
    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Compute DOM-anchored continuous stage coordinate [0..5]:
  // 0 = Hero, 1 = Focus 01 (Arms), 2 = Focus 02 (Back 180°), 3 = Focus 03 (Core), 4 = Focus 04 (Legs), 5 = Section 02 entry
  useEffect(() => {
    const measureRunway = () => {
      const vh = Math.max(window.innerHeight, 560);
      const scrollY = window.scrollY;

      const focusAnchors = FOCUS_STAGE_IDS.map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return rect.top + scrollY + rect.height * 0.5 - vh * 0.5;
      });

      const allFound = focusAnchors.every((v): v is number => v !== null);
      if (allFound) {
        const runwayEl = document.getElementById("hero-stage-runway");
        const achEl = document.getElementById("achievements");
        const exitY = achEl
          ? achEl.getBoundingClientRect().top + scrollY - vh * 0.16
          : runwayEl
          ? runwayEl.offsetTop + runwayEl.offsetHeight - vh * 0.25
          : (focusAnchors[3] as number) + vh * 0.85;

        const anchors = [
          0,
          Math.max(120, focusAnchors[0] as number),
          Math.max((focusAnchors[0] as number) + 120, focusAnchors[1] as number),
          Math.max((focusAnchors[1] as number) + 120, focusAnchors[2] as number),
          Math.max((focusAnchors[2] as number) + 120, focusAnchors[3] as number),
          Math.max((focusAnchors[3] as number) + 160, exitY),
        ];

        let stage = 0;
        if (scrollY <= anchors[0]) {
          stage = 0;
        } else if (scrollY >= anchors[5]) {
          stage = 5;
        } else {
          for (let i = 0; i < 5; i++) {
            if (scrollY >= anchors[i] && scrollY <= anchors[i + 1]) {
              const span = Math.max(anchors[i + 1] - anchors[i], 1);
              stage = i + (scrollY - anchors[i]) / span;
              break;
            }
          }
        }
        rawRunwayProgress.set(THREE.MathUtils.clamp(stage, 0, 5));
        return;
      }

      // Fallback before DOM sections hydrate
      const runwayEl = document.getElementById("hero-stage-runway");
      const scrollable = runwayEl
        ? Math.max(runwayEl.offsetHeight - vh * 0.5, 1)
        : vh * 4.2;
      rawRunwayProgress.set(THREE.MathUtils.clamp((scrollY / scrollable) * 5, 0, 5));
    };

    measureRunway();
    const t = setTimeout(measureRunway, 350);
    window.addEventListener("scroll", measureRunway, { passive: true });
    window.addEventListener("resize", measureRunway);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", measureRunway);
      window.removeEventListener("resize", measureRunway);
    };
  }, [rawRunwayProgress]);

  // Feed spring-damped stage progress into 3D rig:
  // Keep opacity === 1 through ALL 4 Focus stages (0..4.22), ONLY fade-out AFTER Focus 04 (4.22..4.92)
  useEffect(() => {
    const applyProgress = (s: number) => {
      runwayProgressRef.current = s;
      // Expose live spring lag for fast-scroll velocity toast detector
      document.documentElement.dataset.jelyosStageLag = Math.abs(
        rawRunwayProgress.get() - s
      ).toFixed(3);
      setCanOrbitInteract(s < 0.45);

      const fade =
        s <= 4.22 ? 1 : THREE.MathUtils.clamp(1 - (s - 4.22) / 0.7, 0, 1);
      setCanvasOpacity(fade);
      setCanvasHidden(fade <= 0.01);
    };

    applyProgress(smoothRunwayProgress.get());
    return smoothRunwayProgress.on("change", applyProgress);
  }, [smoothRunwayProgress, rawRunwayProgress]);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const sync = () => {
      setIsFinePointerDesktop(mq.matches);
      if (!mq.matches) {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      setIsVisibleTab(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (!enabled || !webglSupported) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 ${
          theme === "light" ? "bg-[#F8FAFC]" : "bg-[#0D0F0E]"
        }`}
      />
    );
  }

  const bgHex = theme === "light" ? "#F8FAFC" : "#0D0F0E";
  const gridMain = theme === "light" ? "#CBD5E1" : "#374151";
  const gridSub = theme === "light" ? "#E2E8F0" : "#1F2937";
  const isActiveStage = isVisibleTab && !canvasHidden;
  const orbitInteractive = isFinePointerDesktop && canOrbitInteract && !canvasHidden;

  return (
    <div
      aria-hidden="true"
      style={{
        opacity: canvasOpacity,
        visibility: canvasHidden ? "hidden" : "visible",
      }}
      className={`fixed inset-0 z-0 h-full w-full ${
        orbitInteractive ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <Canvas
        // R3F's wrapper div sets pointer-events:auto inline, overriding the parent's
        // pointer-events-none — override explicitly so touches/scrolls pass through.
        style={{
          pointerEvents: orbitInteractive ? "auto" : "none",
          touchAction: "pan-y",
        }}
        shadows
        dpr={isFinePointerDesktop ? [1, 1.5] : [1, 1.25]}
        camera={{ position: [0, 0.16, 5.55], fov: 42 }}
        frameloop={isActiveStage ? "always" : "demand"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: theme === "light" ? 1.05 : 0.98,
        }}
      >
        <color attach="background" args={[bgHex]} />
        <fog
          attach="fog"
          args={[bgHex, theme === "light" ? 5.8 : 7.2, theme === "light" ? 13.5 : 16.5]}
        />

        {/* 3-Point Physique Studio Lighting + Stage 2 Rim Boost */}
        <StagePhysiqueLighting
          theme={theme}
          pointerRef={pointerRef}
          runwayProgressRef={runwayProgressRef}
          reducedMotion={prefersReducedMotion}
        />

        {/* Subtle Wireframe Spatial Coordinate Grid Floor */}
        <gridHelper
          args={[24, 32, gridMain, gridSub]}
          position={[0, -1.65, 0]}
        />

        <ChoreographyStageRig
          runwayProgressRef={runwayProgressRef}
          pointerRef={pointerRef}
          materialMode={materialMode}
          theme={theme}
          onModelReady={handleModelReady}
          reducedMotion={prefersReducedMotion}
          orbitEnabled={orbitInteractive}
        />
        <SilverParticleField
          theme={theme}
          pointerRef={pointerRef}
          reducedMotion={prefersReducedMotion}
          count={isFinePointerDesktop ? 1000 : 480}
        />
      </Canvas>

      {!canvasHidden && <Hero3DLoadingOverlay isReady={isModelReady} theme={theme} />}

      {theme === "light" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#F8FAFC]/25"
        />
      )}
    </div>
  );
}
