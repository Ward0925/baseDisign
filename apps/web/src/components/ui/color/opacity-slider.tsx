"use client";

import { useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/shareLogic/utils";

type OpacitySliderProps = {
  value: number;
  onChange: (value: number) => void;
  label: string;
  className?: string;
};

function clamp01(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function snapOpacity(value: number) {
  return Math.round(clamp01(value) / 0.008) * 0.008;
}

export function OpacitySlider({ value, onChange, label, className }: OpacitySliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const opacity = clamp01(value);

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    onChange(snapOpacity((event.clientX - rect.left) / Math.max(rect.width, 1)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.08 : 0.008;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(snapOpacity(opacity - step));
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onChange(snapOpacity(opacity + step));
    }
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(opacity * 100)}
      className={cn(
        "relative h-8 cursor-pointer rounded-full outline-none focus-visible:brightness-110",
        className,
      )}
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          updateFromPointer(event);
        }
      }}
      onKeyDown={onKeyDown}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full border border-border"
        style={{
          backgroundImage:
            "linear-gradient(45deg, rgb(160 168 176 / 0.56) 25%, transparent 25%), linear-gradient(-45deg, rgb(160 168 176 / 0.56) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgb(160 168 176 / 0.56) 75%), linear-gradient(-45deg, transparent 75%, rgb(160 168 176 / 0.56) 75%)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to right, transparent, var(--primary))`,
            opacity: 0.72,
          }}
        />
      </div>
      <span
        aria-hidden
        className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary shadow-[0_0_0_2px_rgb(32_37_42_/_0.56)]"
        style={{ left: `${opacity * 100}%` }}
      />
    </div>
  );
}
