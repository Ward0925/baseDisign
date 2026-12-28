"use client";

import {
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import { GlassSurface, type GlassSurfaceHandle } from "@/components/ui/glass";
import { cn } from "@/shareLogic/utils";

interface GlassInputProps extends Omit<ComponentProps<"input">, "size"> {
  icon?: ReactNode;
  trailing?: ReactNode;
  tint?: number;
  radius?: number;
  /** sm 32, md 48. A number keeps the native input size attribute. Default md. */
  size?: "sm" | "md" | number;
}

export function GlassInput({
  icon,
  trailing,
  tint = 0.4,
  radius,
  size = "md",
  placeholder,
  className,
  disabled,
  onFocus,
  onBlur,
  ...props
}: GlassInputProps) {
  const compact = size === "sm";
  const nativeSize = typeof size === "number" ? size : undefined;
  const resolvedRadius = radius ?? (compact ? 9999 : 16);
  const [focused, setFocused] = useState(false);
  const surfaceRef = useRef<GlassSurfaceHandle | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    surfaceRef.current?.setTintLift(0.04);
    if (glowRef.current) glowRef.current.style.opacity = "1";
    onFocus?.(e);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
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
      radius={resolvedRadius}
      className={cn(
        "group/glass-input relative",
        disabled ? "pointer-events-none opacity-50" : null,
        className,
      )}
    >
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 group-focus-within/glass-input:opacity-100"
        style={{
          boxShadow: "inset 0 0 0 2px var(--glass-focus), 0 0 16px var(--glass-focus)",
        }}
      />

      <div
        className={
          compact
            ? "relative flex min-h-[var(--input-height-sm)] items-center gap-2 px-[var(--input-px-sm)] py-0"
            : "relative flex min-h-[var(--input-height)] items-center gap-2 px-[var(--input-px)] py-2"
        }
      >
        {icon && (
          <span
            className="shrink-0 text-muted-foreground transition-colors duration-150"
            style={{ color: focused ? "var(--foreground)" : undefined }}
          >
            {icon}
          </span>
        )}
        <input
          className={cn(
            "w-full bg-transparent text-base leading-6 text-foreground outline-none placeholder:text-muted-foreground",
            "caret-foreground",
            "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          )}
          placeholder={placeholder}
          disabled={disabled}
          size={nativeSize}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {trailing ? <span className="shrink-0">{trailing}</span> : null}
      </div>
    </GlassSurface>
  );
}
