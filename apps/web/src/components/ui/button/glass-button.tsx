"use client";

import { type ComponentProps, type ReactNode, useRef } from "react";
import { GlassSurface, type GlassSurfaceHandle, useGlassDark, useGlassTick } from "@/components/ui/glass";
import { Track, glide, easeGel, easeSoft, PRESS, RELEASE } from "./shareLogic/glass-motion";
import { cn } from "@/shareLogic/utils";

export type GlassButtonTone =
  | "create"
  | "edit"
  | "update"
  | "delete"
  | "query"
  | "filter"
  | "info"
  | "warning"
  | "error"
  | "success"
  | "failure"
  | "running"
  | "pending"
  | "active"
  | "disabled"
  | "draft"
  | "cancelled";

export type GlassButtonSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<
  GlassButtonSize,
  { icon: string; capsule: string; pad: string }
> = {
  sm: {
    icon: "size-[var(--button-size-sm)]",
    capsule: "h-[var(--button-size-sm)]",
    pad: "px-[var(--button-px-sm)]",
  },
  md: {
    icon: "size-[var(--button-size-md)]",
    capsule: "h-[var(--button-size-md)]",
    pad: "px-[var(--button-px-md)]",
  },
  lg: {
    icon: "size-[var(--button-size-lg)]",
    capsule: "h-[var(--button-size-lg)]",
    pad: "px-[var(--button-px-lg)]",
  },
};

interface GlassButtonProps extends ComponentProps<"button"> {
  /** Frosted tint 0–1. */
  tint?: number;
  /** "icon" = circular disc, "capsule" = text pill. */
  variant?: "icon" | "capsule";
  /** sm 32, md 48, lg 56. Default md. */
  size?: GlassButtonSize;
  /** Toggle selection. Multiple buttons may be selected together. */
  selected?: boolean;
  /** Semantic color for text, icon, and glass. */
  tone?: GlassButtonTone;
  children?: ReactNode;
}

export function GlassButton({
  tint = 0.4,
  variant = "icon",
  size = "md",
  selected,
  tone,
  children,
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: GlassButtonProps) {
  const surface = useRef<GlassSurfaceHandle | null>(null);
  const scaleEl = useRef<HTMLSpanElement | null>(null);
  const scale = useRef(new Track(1));
  const isIcon = variant === "icon";
  const sizeClass = SIZE_CLASS[size];
  const dark = useGlassDark();
  useGlassTick();
  const toneColor = tone ? `var(--${tone})` : "var(--primary)";
  const idleColor = tone ? toneColor : undefined;
  const selectedGlass = tone
    ? `var(--${tone}-glass-selected)`
    : "var(--primary-glass-selected)";
  const selectedRing = dark
    ? "rgba(255,255,255,0.28)"
    : "rgba(255,255,255,0.72)";

  const press = () => {
    scale.current.watch((v) => {
      if (scaleEl.current) scaleEl.current.style.scale = String(v);
    });
    surface.current?.setTintLift(-0.14);
    glide(scale.current, 0.92, PRESS, easeGel);
  };

  const release = () => {
    surface.current?.setTintLift(0);
    glide(scale.current, 1, RELEASE, easeSoft);
  };

  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "relative shrink-0 select-none whitespace-nowrap outline-none transition-[filter] focus-visible:brightness-110 disabled:pointer-events-none disabled:opacity-50",
        "rounded-full",
        className,
      )}
      onPointerDown={(e) => { if (!props.disabled) press(); onPointerDown?.(e); }}
      onPointerUp={(e) => { release(); onPointerUp?.(e); }}
      onPointerLeave={(e) => { release(); onPointerLeave?.(e); }}
      onPointerCancel={(e) => { release(); onPointerCancel?.(e); }}
      {...props}
    >
      <span ref={scaleEl} className="block origin-center" style={{ scale: "1" }}>
        <GlassSurface
          handleRef={surface}
          tint={tint}
          opacityVar="--glass-opacity-button"
          radius={9999}
          className={cn(!tone && !selected ? "text-foreground" : undefined, isIcon ? sizeClass.icon : sizeClass.capsule)}
          style={{ color: selected ? toneColor : idleColor }}
          contentClassName={cn(
            "flex items-center justify-center overflow-hidden",
            !isIcon && sizeClass.pad,
          )}
        >
          {tone && !selected ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
              style={{ background: `var(--${tone}-glass)` }}
            />
          ) : null}
          {selected ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
              style={{
                background: selectedGlass,
                boxShadow: `inset 0 0 0 1px ${selectedRing}, inset 0 1px 0 rgba(255,255,255,0.56)`,
              }}
            />
          ) : null}
          <span className="relative z-10 whitespace-nowrap text-base leading-6 font-medium">{children}</span>
        </GlassSurface>
      </span>
    </button>
  );
}
