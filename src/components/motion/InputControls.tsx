"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X, Sun, Moon } from "lucide-react";
import {
  SPRING_BOUNCY,
  SPRING_RUBBER,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  useTactileMotion,
} from "./presets";

/* ============================================================================
 * 1. JELLY SLIDER — Elastic range slider with floating value bubble on drag
 * ============================================================================ */
interface JellySliderProps {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  className?: string;
}

export function JellySlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  className = "",
}: JellySliderProps) {
  const { reduced } = useTactileMotion();
  const [dragging, setDragging] = useState(false);
  const [tilt, setTilt] = useState(0);
  const lastValRef = useRef(value);

  const clamped = Math.min(max, Math.max(min, value));
  const pct = ((clamped - min) / Math.max(max - min, 1)) * 100;

  const handleChange = (nextVal: number) => {
    const delta = nextVal - lastValRef.current;
    lastValRef.current = nextVal;
    if (!reduced) {
      setTilt(Math.max(-14, Math.min(14, delta * 3.5)));
    }
    onChange(nextVal);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#9CA3AF]">
          {label}
        </label>
        <NumberStepper
          value={clamped}
          min={min}
          max={max}
          step={step}
          unit={unit}
          onChange={onChange}
        />
      </div>

      <div className="relative flex h-9 items-center">
        {/* Floating Jelly Bubble */}
        <AnimatePresence>
          {dragging && !reduced && (
            <motion.div
              key="jelly-bubble"
              initial={{ opacity: 0, y: 6, scale: 0.65 }}
              animate={{
                opacity: 1,
                y: -30,
                scale: 1.06,
                rotate: tilt,
              }}
              exit={{ opacity: 0, y: 4, scale: 0.7 }}
              transition={SPRING_RUBBER}
              style={{ left: `calc(${pct}% - 28px)` }}
              className="pointer-events-none absolute top-0 z-20 flex h-7 min-w-[56px] items-center justify-center rounded-full bg-white px-2.5 text-xs font-bold text-[#0D0F0E] shadow-lg will-change-transform"
            >
              <span className="font-numeric">
                {clamped}
                {unit}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Elastic Track */}
        <motion.div
          animate={
            dragging && !reduced
              ? { scaleY: 1.38 }
              : { scaleY: 1 }
          }
          transition={SPRING_BOUNCY}
          className="relative h-2.5 w-full overflow-hidden rounded-full border border-white/10 bg-[#0D0F0E] will-change-transform"
        >
          <div
            className="h-full rounded-full bg-white transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </motion.div>

        {/* Tactile Thumb */}
        <motion.div
          aria-hidden="true"
          animate={
            dragging && !reduced
              ? { scale: 1.25, scaleX: 1.12 }
              : { scale: 1, scaleX: 1 }
          }
          transition={SPRING_RUBBER}
          style={{ left: `calc(${pct}% - 10px)` }}
          className="pointer-events-none absolute h-5 w-5 rounded-full border-2 border-[#0D0F0E] bg-white shadow-[0_0_16px_rgba(255,255,255,0.45)] will-change-transform"
        />

        {/* Native accessible input overlay */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          onChange={(e) => handleChange(Number(e.target.value))}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => {
            setDragging(false);
            setTilt(0);
          }}
          onPointerCancel={() => {
            setDragging(false);
            setTilt(0);
          }}
          onBlur={() => {
            setDragging(false);
            setTilt(0);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. NUMBER STEPPER — Increment/decrement with vertical rolling digit display
 * ============================================================================ */
interface NumberStepperProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}

export function NumberStepper({
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: NumberStepperProps) {
  const { reduced } = useTactileMotion();
  const [dir, setDir] = useState(1);

  const dec = () => {
    const next = Math.max(min, Number((value - step).toFixed(1)));
    setDir(-1);
    onChange(next);
  };

  const inc = () => {
    const next = Math.min(max, Number((value + step).toFixed(1)));
    setDir(1);
    onChange(next);
  };

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0D0F0E] p-0.5">
      <motion.button
        type="button"
        onClick={dec}
        disabled={value <= min}
        whileTap={reduced ? undefined : { scale: 0.85 }}
        transition={SPRING_TACTILE}
        aria-label="Giảm giá trị"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </motion.button>

      <div className="relative flex h-6 min-w-[54px] items-center justify-center overflow-hidden px-1.5">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.span
            key={value}
            custom={dir}
            initial={reduced ? { opacity: 0 } : { y: dir > 0 ? 14 : -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: dir > 0 ? -14 : 14, opacity: 0 }}
            transition={SPRING_SNAPPY}
            className="font-numeric inline-block text-xs font-bold text-white"
          >
            {value}
            {unit}
          </motion.span>
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        onClick={inc}
        disabled={value >= max}
        whileTap={reduced ? undefined : { scale: 0.85 }}
        transition={SPRING_TACTILE}
        aria-label="Tăng giá trị"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </motion.button>
    </div>
  );
}

/* ============================================================================
 * 3. SPRINGY INPUT — Glow focus border + spring-animated floating label
 * ============================================================================ */
interface SpringyInputProps {
  id?: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  step?: string;
  className?: string;
}

export function SpringyInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  required = false,
  minLength,
  step,
  className = "",
}: SpringyInputProps) {
  const { reduced } = useTactileMotion();
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.length > 0;

  return (
    <div className={`relative ${className}`}>
      <motion.div
        animate={{
          boxShadow: focused
            ? "0 0 0 1px rgba(255,255,255,0.65), 0 0 22px rgba(255,255,255,0.12)"
            : "0 0 0 1px rgba(255,255,255,0.14), 0 0 0px rgba(255,255,255,0)",
        }}
        transition={reduced ? { duration: 0.12 } : SPRING_SNAPPY}
        className="relative rounded-xl bg-[#0D0F0E]"
      >
        <motion.label
          htmlFor={id}
          animate={
            lifted
              ? { y: -10, scale: 0.82, opacity: 0.95 }
              : { y: 0, scale: 1, opacity: 0.65 }
          }
          transition={reduced ? { duration: 0.12 } : SPRING_BOUNCY}
          className="pointer-events-none absolute left-3.5 top-3.5 origin-left text-xs font-medium text-[#D1D5DB] will-change-transform"
        >
          {label}
        </motion.label>

        <input
          id={id}
          type={type}
          required={required}
          minLength={minLength}
          step={step}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[50px] w-full rounded-xl bg-transparent px-3.5 pt-4 pb-1.5 text-sm text-white focus:outline-none"
        />
      </motion.div>
    </div>
  );
}

/* ============================================================================
 * 4. GOAL TAG INPUT — Spring add/remove tag pills for fitness objectives
 * ============================================================================ */
interface GoalTagInputProps {
  presets: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}

export function GoalTagInput({
  presets,
  selected,
  onChange,
  placeholder = "Thêm mục tiêu riêng rồi nhấn Enter...",
}: GoalTagInputProps) {
  const { reduced } = useTactileMotion();
  const [draft, setDraft] = useState("");

  const togglePreset = (tag: string) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else {
      onChange([...selected, tag]);
    }
  };

  const addCustom = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!selected.includes(clean)) {
      onChange([...selected, clean]);
    }
    setDraft("");
  };

  return (
    <div className="space-y-2.5">
      {/* Preset Toggle Chips */}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((tag) => {
          const active = selected.includes(tag);
          return (
            <motion.button
              key={tag}
              type="button"
              onClick={() => togglePreset(tag)}
              whileHover={reduced ? undefined : { scale: 1.03 }}
              whileTap={reduced ? undefined : { scale: 0.93 }}
              transition={SPRING_BOUNCY}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-white bg-white text-[#0D0F0E]"
                  : "border-white/15 bg-white/5 text-[#D1D5DB] hover:border-white/35 hover:text-white"
              }`}
            >
              {active ? "✓ " : "+ "}
              {tag}
            </motion.button>
          );
        })}
      </div>

      {/* Active Tags + Custom Tag Field */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D0F0E] px-3 py-2 focus-within:border-white/45">
        <AnimatePresence mode="popLayout">
          {selected.map((tag) => (
            <motion.span
              key={tag}
              layout
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
              transition={SPRING_BOUNCY}
              className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold text-white"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => onChange(selected.filter((t) => t !== tag))}
                aria-label={`Xóa mục tiêu ${tag}`}
                className="cursor-pointer rounded-full p-0.5 text-[#D1D5DB] hover:bg-white/15 hover:text-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>

        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            } else if (e.key === "Backspace" && !draft && selected.length > 0) {
              onChange(selected.slice(0, -1));
            }
          }}
          placeholder={placeholder}
          className="min-w-[160px] flex-1 bg-transparent py-1 text-xs text-white placeholder-[#6B7280] focus:outline-none"
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. PHYSICS TOGGLE SWITCH — Tactile Dark/Light switch with elastic knob lag
 * ============================================================================ */
interface PhysicsToggleSwitchProps {
  checked: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
  mode?: "theme" | "boolean";
}

export function PhysicsToggleSwitch({
  checked,
  onToggle,
  ariaLabel = "Chuyển chế độ",
  mode = "theme",
}: PhysicsToggleSwitchProps) {
  const { reduced } = useTactileMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => onToggle(e)}
      className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white ${
        checked
          ? "border-white/35 bg-white/20"
          : "border-white/15 bg-[#0D0F0E]"
      }`}
    >
      <motion.span
        layout
        transition={
          reduced
            ? { duration: 0.12 }
            : { type: "spring", stiffness: 360, damping: 22, mass: 0.9 }
        }
        animate={{
          x: checked ? 24 : 0,
        }}
        whileTap={reduced ? undefined : { scaleX: 1.24, scaleY: 0.9 }}
        className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-white text-[#0D0F0E] shadow-md will-change-transform"
      >
        {mode === "theme" ? (
          checked ? (
            <Sun className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Moon className="h-3 w-3" aria-hidden="true" />
          )
        ) : (
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              checked ? "bg-emerald-600" : "bg-slate-400"
            }`}
          />
        )}
      </motion.span>
    </button>
  );
}
