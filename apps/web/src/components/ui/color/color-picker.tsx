"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Pipette } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import { GlassInput, Label } from "@/components/ui/form";
import { placeSelectMenu } from "@/components/ui/shareLogic/select-menu";
import { OpacitySlider } from "./opacity-slider";
import {
  clamp01,
  hexToHsv,
  hsvToHex,
  hueCss,
  isHexColor,
  normalizeHex,
  type HsvColor,
} from "./shareLogic/color-space";
import { cn } from "@/shareLogic/utils";

type ColorPickerChannel = "hue" | "alpha" | "saturation" | "brightness";

type ColorPickerContextValue = {
  hsv: HsvColor;
  hex: string;
  disabled: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  setHsv: (next: Partial<HsvColor>) => void;
  setHex: (hex: string) => void;
  anchorRef: { current: HTMLDivElement | null };
};

const ColorPickerContext = createContext<ColorPickerContextValue | null>(null);

function useColorPicker() {
  const context = useContext(ColorPickerContext);
  if (!context) {
    throw new Error("ColorPicker 子元件必須放在 ColorPicker 內");
  }
  return context;
}

type ColorPickerProps = {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
  label?: string;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

export function ColorPicker({
  value,
  defaultValue = "#e6eaee",
  onChange,
  onValueChange,
  label = "色彩檢視器",
  compact = false,
  disabled = false,
  className,
  children,
}: ColorPickerProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const hueRef = useRef(hexToHsv(value ?? defaultValue).h);
  const current = value ?? uncontrolled;
  const hsv = hexToHsv(current, hueRef.current);
  hueRef.current = hsv.h;

  const emit = useCallback(
    (next: string) => {
      if (value === undefined) setUncontrolled(next);
      onChange?.(next);
      onValueChange?.(next);
    },
    [onChange, onValueChange, value],
  );

  const setHsv = useCallback(
    (patch: Partial<HsvColor>) => {
      const next = { ...hsv, ...patch };
      hueRef.current = next.h;
      emit(hsvToHex(next));
    },
    [emit, hsv],
  );

  const setHex = useCallback(
    (next: string) => {
      const normalized = normalizeHex(next, "");
      if (!normalized) return;
      hueRef.current = hexToHsv(normalized, hueRef.current).h;
      emit(normalized.length === 9 ? normalized.slice(0, 7) : normalized);
    },
    [emit],
  );

  const context = useMemo(
    () => ({
      hsv,
      hex: hsvToHex({ ...hsv, a: 1 }).slice(0, 7),
      disabled,
      open,
      setOpen,
      setHsv,
      setHex,
      anchorRef,
    }),
    [disabled, hsv, open, setHex, setHsv],
  );

  return (
    <ColorPickerContext.Provider value={context}>
      <div className={cn("grid gap-4", className)}>
        {children ?? (
          <ColorPickerField label={label} compact={compact} />
        )}
      </div>
    </ColorPickerContext.Provider>
  );
}

function ColorPickerField({ label, compact }: { label: string; compact: boolean }) {
  const inputId = useId();
  return (
    <div className="grid gap-4">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex items-center gap-4">
        <ColorPickerPopover>
          <ColorPickerTrigger />
          <ColorPickerContent>
            <ColorPickerArea />
            <div className="flex items-center gap-4">
              <ColorPickerEyeDropper />
              <div className="grid min-w-0 flex-1 gap-2">
                <ColorPickerSlider channel="hue" />
              </div>
            </div>
          </ColorPickerContent>
        </ColorPickerPopover>
        <ColorPickerInput id={inputId} />
      </div>
      {compact ? null : <ColorPickerPreview />}
    </div>
  );
}

export function ColorPickerTrigger({ className, label }: { className?: string; label?: string }) {
  const { hex, disabled, open, setOpen } = useColorPicker();
  return (
    <button
      type="button"
      aria-label={label ?? `選擇色彩 ${hex}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      disabled={disabled}
      className={cn(
        "size-12 shrink-0 rounded-2xl border border-border outline-none focus-visible:brightness-110 disabled:opacity-50",
        className,
      )}
      style={{ background: hex }}
      onClick={() => setOpen(!open)}
    />
  );
}

export function ColorPickerPopover({ children }: { children: ReactNode }) {
  const { anchorRef } = useColorPicker();
  return (
    <div ref={anchorRef} className="relative">
      {children}
    </div>
  );
}

export function ColorPickerContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { open, setOpen, anchorRef } = useColorPicker();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({ position: "fixed", width: 256, zIndex: 50 });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [anchorRef, open, setOpen]);

  useLayoutEffect(() => {
    if (!open) return;
    const trigger = anchorRef.current;
    if (!trigger) return;
    const update = () => {
      const { top, left } = placeSelectMenu(
        trigger.getBoundingClientRect(),
        { width: 256, height: panelRef.current?.offsetHeight ?? 0 },
        { matchAnchorWidth: false },
      );
      setStyle({ position: "fixed", top, left, width: 256, zIndex: 50 });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorRef, open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      data-glass-popup=""
      role="dialog"
      aria-label="色彩檢視器"
      className={cn(
        "grid gap-4 rounded-3xl border border-border bg-popover p-4 text-popover-foreground shadow-lg",
        className,
      )}
      style={style}
    >
      {children}
    </div>,
    document.body,
  );
}

export function ColorPickerArea({ className }: { className?: string }) {
  const { hsv, disabled, setHsv } = useColorPicker();
  const areaRef = useRef<HTMLDivElement | null>(null);

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const area = areaRef.current;
    if (!area || disabled) return;
    const rect = area.getBoundingClientRect();
    const s = clamp01((event.clientX - rect.left) / Math.max(rect.width, 1));
    const v = clamp01(1 - (event.clientY - rect.top) / Math.max(rect.height, 1));
    setHsv({ s, v });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const step = event.shiftKey ? 0.1 : 0.01;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setHsv({ s: clamp01(hsv.s - step) });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setHsv({ s: clamp01(hsv.s + step) });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHsv({ v: clamp01(hsv.v + step) });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setHsv({ v: clamp01(hsv.v - step) });
    }
  };

  return (
    <div
      ref={areaRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="彩度與明度"
      aria-valuetext={`彩度 ${Math.round(hsv.s * 100)}%，明度 ${Math.round(hsv.v * 100)}%`}
      className={cn(
        "relative h-40 w-full min-w-0 cursor-crosshair overflow-hidden rounded-2xl outline-none focus-visible:brightness-110",
        className,
      )}
      style={{ background: hueCss(hsv.h) }}
      onPointerDown={(event) => {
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
      <div className="absolute inset-0 bg-linear-to-r from-white to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-black to-transparent" />
      <span
        aria-hidden
        className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgb(32_37_42_/_0.72)]"
        style={{
          left: `${hsv.s * 100}%`,
          top: `${(1 - hsv.v) * 100}%`,
          background: hsvToHex({ ...hsv, a: 1 }),
        }}
      />
    </div>
  );
}

export function ColorPickerSlider({
  channel,
  className,
}: {
  channel: ColorPickerChannel;
  className?: string;
}) {
  const { hsv, disabled, setHsv } = useColorPicker();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const max = channel === "hue" ? 360 : 1;
  const value =
    channel === "hue"
      ? hsv.h
      : channel === "alpha"
        ? hsv.a
        : channel === "saturation"
          ? hsv.s
          : hsv.v;

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track || disabled) return;
    const rect = track.getBoundingClientRect();
    const ratio = clamp01((event.clientX - rect.left) / Math.max(rect.width, 1));
    const next = channel === "hue" ? ratio * 360 : ratio;
    if (channel === "hue") setHsv({ h: next });
    else if (channel === "alpha") setHsv({ a: next });
    else if (channel === "saturation") setHsv({ s: next });
    else setHsv({ v: next });
  };

  const background =
    channel === "hue"
      ? "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)"
      : channel === "alpha"
        ? `linear-gradient(to right, transparent, ${hsvToHex({ ...hsv, a: 1 })})`
        : channel === "saturation"
          ? `linear-gradient(to right, ${hsvToHex({ ...hsv, s: 0, a: 1 })}, ${hsvToHex({ ...hsv, s: 1, a: 1 })})`
          : `linear-gradient(to right, #000000, ${hsvToHex({ ...hsv, v: 1, a: 1 })})`;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={channel === "hue" ? "色相" : channel === "alpha" ? "透明度" : channel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn(
        "relative h-4 w-full min-w-0 cursor-pointer rounded-full outline-none focus-visible:brightness-110",
        className,
      )}
      style={{ background }}
      onPointerDown={(event) => {
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          updateFromPointer(event);
        }
      }}
      onKeyDown={(event) => {
        if (disabled) return;
        const step = channel === "hue" ? (event.shiftKey ? 10 : 1) : event.shiftKey ? 0.1 : 0.01;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          event.preventDefault();
          const next = Math.max(0, value - step);
          if (channel === "hue") setHsv({ h: next });
          else if (channel === "alpha") setHsv({ a: next });
          else if (channel === "saturation") setHsv({ s: next });
          else setHsv({ v: next });
        } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          event.preventDefault();
          const next = Math.min(max, value + step);
          if (channel === "hue") setHsv({ h: next });
          else if (channel === "alpha") setHsv({ a: next });
          else if (channel === "saturation") setHsv({ s: next });
          else setHsv({ v: next });
        }
      }}
    >
      <span
        aria-hidden
        className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgb(32_37_42_/_0.72)]"
        style={{
          left: `${(value / max) * 100}%`,
          background: channel === "hue" ? hueCss(hsv.h) : hsvToHex({ ...hsv, a: 1 }),
        }}
      />
    </div>
  );
}

export function ColorPickerInput({
  id,
  className,
  size,
  label = "色碼",
  icon,
}: {
  id?: string;
  className?: string;
  size?: "sm" | "md";
  label?: string;
  icon?: ReactNode;
}) {
  const { hex, disabled, setHex } = useColorPicker();
  const [draft, setDraft] = useState(hex);

  useEffect(() => {
    setDraft(hex);
  }, [hex]);

  const commit = () => {
    if (isHexColor(draft.startsWith("#") ? draft : `#${draft}`)) {
      setHex(draft);
      return;
    }
    setDraft(hex);
  };

  return (
    <GlassInput
      id={id}
      size={size}
      icon={icon}
      radius={size === "sm" ? undefined : 16}
      disabled={disabled}
      className={cn("min-w-0 flex-1", className)}
      value={draft}
      aria-label={label}
      placeholder="#e6eaee"
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        }
      }}
    />
  );
}

export function ColorPickerEyeDropper() {
  const { disabled, setHex } = useColorPicker();
  const supported = typeof window !== "undefined" && "EyeDropper" in window;

  if (!supported) return null;

  return (
    <GlassTooltip content="吸取畫面色彩">
    <GlassButton
      size="sm"
      aria-label="吸取畫面色彩"
      disabled={disabled}
      onClick={() => {
        const EyeDropperCtor = (
          window as Window & {
            EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
          }
        ).EyeDropper;
        if (!EyeDropperCtor) return;
        void new EyeDropperCtor().open().then((result) => {
          setHex(result.sRGBHex);
        });
      }}
    >
      <Pipette className="size-4" />
    </GlassButton>
    </GlassTooltip>
  );
}

export function ColorPickerPreview() {
  const { hex } = useColorPicker();
  return <div className="h-16 rounded-2xl" style={{ background: hex }} aria-hidden />;
}

export function ColorPickerInline({
  value,
  onChange,
  label,
  withAlpha = false,
  alpha = 1,
  onAlphaChange,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  withAlpha?: boolean;
  alpha?: number;
  onAlphaChange?: (alpha: number) => void;
}) {
  return (
    <ColorPicker value={value} onChange={onChange} className="min-w-0 gap-4">
      {label ? <p className="text-base leading-6 font-semibold">{label}</p> : null}
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      {withAlpha ? (
        <div className="grid gap-2">
          <span className="text-base leading-6 text-muted-foreground">
            透明度 {Math.round(alpha * 100)}%
          </span>
          <OpacitySlider
            value={alpha}
            label={`${label ?? "色彩"}透明度`}
            onChange={(next) => onAlphaChange?.(next)}
          />
        </div>
      ) : null}
      <div className="flex min-w-0 items-center gap-4">
        <ColorPickerEyeDropper />
        <ColorPickerInput />
      </div>
    </ColorPicker>
  );
}
