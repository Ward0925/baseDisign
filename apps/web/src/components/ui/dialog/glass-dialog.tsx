"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import { GlassSurface } from "@/components/ui/glass";
import { ScrollArea } from "@/components/ui/scroll";
import { readCssPx } from "@/components/ui/shareLogic/css-token";
import { cn } from "@/shareLogic/utils";

export type GlassDialogSize = "sm" | "md" | "lg" | "auto" | number;
export type GlassDialogHeight = "auto" | number;
export type GlassDialogPosition =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";
export type GlassDialogFooterAlign = "left" | "right";

export const DIALOG_SIZE_PX = {
  sm: 384,
  md: 512,
  lg: 768,
} as const;

export function dialogSizePx(size: keyof typeof DIALOG_SIZE_PX): number {
  return readCssPx(`--dialog-size-${size}`, DIALOG_SIZE_PX[size]);
}

const POSITION_CLASS: Record<GlassDialogPosition, string> = {
  center: "items-center justify-center",
  top: "items-start justify-center",
  bottom: "items-end justify-center",
  left: "items-center justify-start",
  right: "items-center justify-end",
  "top-left": "items-start justify-start",
  "top-right": "items-start justify-end",
  "bottom-left": "items-end justify-start",
  "bottom-right": "items-end justify-end",
};

type GlassDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Custom header content. Replaces the default title row, close button stays unless showClose is false. */
  header?: ReactNode;
  footer?: ReactNode;
  footerAlign?: GlassDialogFooterAlign;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  overlay?: boolean;
  /** Close when clicking outside the dialog. Defaults to the `overlay` value. */
  closeOnOutside?: boolean;
  closeOnEscape?: boolean;
  showClose?: boolean;
  size?: GlassDialogSize;
  height?: GlassDialogHeight;
  position?: GlassDialogPosition;
};

export function snapDialogPx(value: number, min?: number, axis: "x" | "y" = "x") {
  const resolvedMin = min ?? (axis === "y" ? readCssPx("--dialog-min-height", 160) : readCssPx("--dialog-min-width", 256));
  const gap = readCssPx("--dialog-gap", 16);
  const snapped = Math.round(value / 8) * 8;
  const viewport =
    typeof window === "undefined"
      ? snapped
      : (axis === "x" ? window.innerWidth : window.innerHeight) - gap * 2;
  const max = Math.max(resolvedMin, viewport);
  return Math.min(Math.max(snapped, resolvedMin), max);
}

function resolveWidth(size: GlassDialogSize): CSSProperties {
  if (size === "auto") {
    return {
      width: "fit-content",
      minWidth: readCssPx("--dialog-min-width", 256),
      maxWidth: `calc(100vw - ${readCssPx("--dialog-gap", 16) * 2}px)`,
    };
  }
  const px = typeof size === "number" ? snapDialogPx(size) : dialogSizePx(size);
  return {
    width: px,
    maxWidth: `calc(100vw - ${readCssPx("--dialog-gap", 16) * 2}px)`,
  };
}

function resolveHeight(height: GlassDialogHeight): CSSProperties {
  const gap = readCssPx("--dialog-gap", 16);
  if (height === "auto") {
    return { maxHeight: `calc(100vh - ${gap * 2}px)` };
  }
  const px = snapDialogPx(height, readCssPx("--dialog-min-height", 160), "y");
  return {
    height: px,
    maxHeight: `calc(100vh - ${gap * 2}px)`,
  };
}

export function GlassDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  header,
  footer,
  footerAlign = "right",
  footerLeft,
  footerRight,
  overlay = true,
  closeOnOutside = overlay,
  closeOnEscape = true,
  showClose = true,
  size = "md",
  height = "auto",
  position = "center",
}: GlassDialogProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const leftContent = footerLeft ?? (footerAlign === "left" ? footer : undefined);
  const rightContent =
    footerRight ?? (footerAlign === "left" ? undefined : footer);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }
    setShown(false);
    const timer = window.setTimeout(() => setMounted(false), 200);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeOnEscape, onOpenChange]);

  useEffect(() => {
    if (!open || !closeOnOutside) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      const element = target instanceof Element ? target : target.parentElement;
      const layer = element?.closest("[role='dialog'], [role='listbox']");
      if (layer && layer !== panelRef.current) return;
      onOpenChange(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open, closeOnOutside, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (typeof document === "undefined" || !mounted) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-40 flex p-[var(--dialog-gap)]",
        POSITION_CLASS[position],
        overlay
          ? open
            ? "pointer-events-auto"
            : "pointer-events-none"
          : "pointer-events-none",
      )}
    >
      {overlay && !closeOnOutside ? (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 bg-black/24 transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
        />
      ) : overlay ? (
        <button
          type="button"
          aria-label="關閉彈窗"
          className={cn(
            "absolute inset-0 bg-black/24 transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => onOpenChange(false)}
        />
      ) : null}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={overlay}
        aria-hidden={!open}
        aria-label={title}
        className={cn(
          "relative z-10 flex max-h-[calc(100vh-2rem)] min-h-0 flex-col overflow-hidden pointer-events-auto transition-[opacity,transform] duration-200 ease-out",
          shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
        style={{ ...resolveWidth(size), ...resolveHeight(height) }}
      >
        <GlassSurface
          tint={0.4}
          radius={24}
          panel
          opacityVar="--glass-opacity-dialog"
          className={cn(
            "flex min-h-0 max-h-[inherit] flex-col overflow-hidden",
            height === "auto" ? "h-auto" : "h-full",
          )}
          contentClassName={cn(
            "flex min-h-0 max-h-[inherit] flex-col overflow-hidden pt-[var(--dialog-padding-top)] pr-[var(--dialog-padding-right)] pb-[var(--dialog-padding-bottom)] pl-[var(--dialog-padding-left)]",
            height === "auto" ? "h-auto" : "h-full",
          )}
        >
          <div className="mb-4 flex shrink-0 items-start justify-between gap-4 pr-2">
            <div className="min-w-0 flex-1">
              {header ?? (
                <div className="grid gap-2">
                  <h2 className="text-base leading-6 font-semibold">{title}</h2>
                  {description ? (
                    <p className="text-base leading-6 text-muted-foreground">{description}</p>
                  ) : null}
                </div>
              )}
            </div>
            {showClose ? (
              <GlassTooltip content="關閉">
              <GlassButton size="sm" aria-label="關閉" onClick={() => onOpenChange(false)}>
                <X className="size-4" />
              </GlassButton>
              </GlassTooltip>
            ) : null}
          </div>
          <ScrollArea
            axis="y"
            flush
            className={cn(
              "min-h-0",
              height === "auto" ? "max-h-[calc(100vh-16rem)]" : "flex-1",
            )}
            viewportClassName={
              height === "auto" ? "h-auto max-h-[calc(100vh-16rem)]" : "h-full"
            }
          >
            <div className="grid gap-6 pr-2">{children}</div>
          </ScrollArea>
          {leftContent || rightContent ? (
            <div
              className={cn(
                "mt-4 flex shrink-0 flex-wrap items-center gap-2 pr-2",
                leftContent && rightContent
                  ? "justify-between"
                  : rightContent
                    ? "justify-end"
                    : "justify-start",
              )}
            >
              {leftContent ? (
                <div className="flex min-w-0 flex-wrap gap-2">{leftContent}</div>
              ) : null}
              {rightContent ? (
                <div className="flex min-w-0 flex-wrap justify-end gap-2">
                  {rightContent}
                </div>
              ) : null}
            </div>
          ) : null}
        </GlassSurface>
      </aside>
    </div>,
    document.body,
  );
}
