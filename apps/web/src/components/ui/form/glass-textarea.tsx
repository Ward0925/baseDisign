"use client";

import {
  type ComponentProps,
  type FocusEvent,
  useRef,
  useState,
} from "react";
import { GlassSurface, type GlassSurfaceHandle } from "@/components/ui/glass";
import { cn } from "@/shareLogic/utils";

interface GlassTextareaProps extends ComponentProps<"textarea"> {
  tint?: number;
  radius?: number;
}

export function GlassTextarea({
  tint = 0.4,
  radius = 16,
  className,
  disabled,
  rows = 4,
  onFocus,
  onBlur,
  ...props
}: GlassTextareaProps) {
  const [, setFocused] = useState(false);
  const surfaceRef = useRef<GlassSurfaceHandle | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const handleFocus = (e: FocusEvent<HTMLTextAreaElement>) => {
    setFocused(true);
    surfaceRef.current?.setTintLift(0.04);
    if (glowRef.current) glowRef.current.style.opacity = "1";
    onFocus?.(e);
  };

  const handleBlur = (e: FocusEvent<HTMLTextAreaElement>) => {
    setFocused(false);
    surfaceRef.current?.setTintLift(0);
    if (glowRef.current) glowRef.current.style.opacity = "0";
    onBlur?.(e);
  };

  return (
    <GlassSurface
      handleRef={surfaceRef}
      tint={tint}
      opacityVar="--glass-opacity-input"
      radius={radius}
      className={cn(
        "group/glass-textarea relative",
        disabled ? "pointer-events-none opacity-50" : null,
        className,
      )}
    >
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 group-focus-within/glass-textarea:opacity-100"
        style={{
          boxShadow: "inset 0 0 0 2px var(--glass-focus), 0 0 16px var(--glass-focus)",
        }}
      />
      <textarea
        rows={rows}
        disabled={disabled}
        className="relative min-h-[var(--textarea-min-height)] w-full resize-y bg-transparent px-[var(--input-px)] py-4 text-base leading-6 text-foreground outline-none placeholder:text-muted-foreground caret-foreground"
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />
    </GlassSurface>
  );
}
