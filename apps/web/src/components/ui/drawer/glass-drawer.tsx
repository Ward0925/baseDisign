"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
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

export type GlassDrawerSide = "left" | "right" | "top" | "bottom";
export type GlassDrawerFooterAlign = "left" | "right";

const SIDE_CLASS: Record<
  GlassDrawerSide,
  { panel: string; closed: string; open: string }
> = {
  right: {
    panel: "top-[var(--drawer-gap)] right-[var(--drawer-gap)] bottom-[var(--drawer-gap)] w-[var(--drawer-size)] max-w-[calc(100%-2*var(--drawer-gap))]",
    closed: "translate-x-[calc(100%+1rem)]",
    open: "translate-x-0",
  },
  left: {
    panel: "top-0 bottom-0 left-0 w-full",
    closed: "-translate-x-[calc(100%+2rem)]",
    open: "translate-x-0",
  },
  top: {
    panel: "top-0 right-0 left-0 h-[var(--drawer-size)] max-h-full",
    closed: "-translate-y-[calc(100%+2rem)]",
    open: "translate-y-0",
  },
  bottom: {
    panel: "bottom-[var(--drawer-gap)] h-[var(--drawer-size)] max-h-[calc(100%-2*var(--drawer-gap))]",
    closed: "translate-y-[calc(100%+1rem)]",
    open: "translate-y-0",
  },
};

type ShellBox = {
  contentLeft: number;
  contentWidth: number;
  belowHeader: number;
};

type GlassDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  /** Pinned below the scrollable body. Stays visible while content scrolls. */
  footer?: ReactNode;
  /** Footer content alignment for `footer`. Default right. */
  footerAlign?: GlassDrawerFooterAlign;
  /** Custom content pinned to the left of the footer. */
  footerLeft?: ReactNode;
  /** Custom content pinned to the right of the footer. */
  footerRight?: ReactNode;
  /** Theme drawer turns this off so the page stays usable while adjusting. */
  overlay?: boolean;
  /** Expand and collapse direction. Default right. */
  side?: GlassDrawerSide;
  /** Matches a `data-drawer-trigger`. Clicking it raises this drawer when another drawer covers it. */
  triggerId?: string;
  /** Stretch `footer` across the full drawer width. */
  footerFull?: boolean;
  /** Push the page content aside while open. Default false. */
  push?: boolean;
  /** Close when clicking outside the drawer. Defaults to the `overlay` value. */
  closeOnOutside?: boolean;
};

function drawerSize() {
  return readCssPx("--drawer-size", 384);
}
function drawerGap() {
  return readCssPx("--drawer-gap", 16);
}
function drawerMinContent() {
  return readCssPx("--drawer-min-content", 320);
}
const PUSH_SIDES: GlassDrawerSide[] = ["left", "right", "top", "bottom"];
const activePushes = new Map<string, { side: GlassDrawerSide; size: number }>();

function applyPushes() {
  const slot = document.body;
  for (const side of PUSH_SIDES) {
    let size = 0;
    for (const entry of activePushes.values()) {
      if (entry.side === side) size = Math.max(size, entry.size);
    }
    if (size > 0) slot.style.setProperty(`--drawer-push-${side}`, `${size}px`);
    else slot.style.removeProperty(`--drawer-push-${side}`);
  }
}

function pushSize(side: GlassDrawerSide, box: ShellBox): number {
  const size = drawerSize() + drawerGap();
  if (side === "left" || side === "right") {
    return box.contentWidth - size >= drawerMinContent() ? size : 0;
  }
  return window.innerHeight - box.belowHeader - size >= drawerMinContent() / 2 ? size : 0;
}

function useDrawerPush(active: boolean, side: GlassDrawerSide, size: number) {
  const id = useId();
  useLayoutEffect(() => {
    if (!active || size <= 0) return;
    activePushes.set(id, { side, size });
    applyPushes();
    return () => {
      activePushes.delete(id);
      applyPushes();
    };
  }, [active, id, side, size]);
}

function raiseLayer(layer: HTMLElement) {
  if (layer !== document.body.lastElementChild) document.body.appendChild(layer);
}

function isTopLayer(layer: HTMLElement | null) {
  const layers = document.querySelectorAll("[data-drawer-layer='open']");
  return layers[layers.length - 1] === layer;
}

function readShellBox(): ShellBox {
  const content = document.querySelector<HTMLElement>("[data-shell-slot], [data-shell-content]");
  const header = document.querySelector<HTMLElement>("[data-shell-header]");
  if (!content || !header) {
    return {
      contentLeft: 16,
      contentWidth: Math.max(0, window.innerWidth - 32),
      belowHeader: 16,
    };
  }

  const contentRect = content.getBoundingClientRect();
  const headerRect = header.getBoundingClientRect();
  return {
    contentLeft: contentRect.left,
    contentWidth: contentRect.width,
    belowHeader: headerRect.bottom + 16,
  };
}

function useShellBox() {
  const [box, setBox] = useState<ShellBox>({
    contentLeft: 16,
    contentWidth: 0,
    belowHeader: 16,
  });

  useLayoutEffect(() => {
    const update = () => setBox(readShellBox());
    update();

    const content = document.querySelector("[data-shell-slot], [data-shell-content]");
    const header = document.querySelector("[data-shell-header]");
    const observer = new ResizeObserver(update);
    if (content) observer.observe(content);
    if (header) observer.observe(header);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return box;
}

function panelStyle(side: GlassDrawerSide, box: ShellBox): CSSProperties | undefined {
  if (side === "bottom") {
    return {
      left: box.contentLeft,
      width: box.contentWidth,
    };
  }
  return undefined;
}

function clipStyle(side: GlassDrawerSide, box: ShellBox): CSSProperties | undefined {
  if (side === "left") {
    return {
      left: box.contentLeft,
      top: box.belowHeader,
      bottom: drawerGap(),
      width: Math.min(drawerSize(), box.contentWidth),
    };
  }
  if (side === "top") {
    return {
      left: box.contentLeft,
      width: box.contentWidth,
      top: box.belowHeader,
      bottom: drawerGap(),
    };
  }
  return undefined;
}

export function GlassDrawer({
  open,
  onOpenChange,
  title,
  children,
  footer,
  footerAlign = "right",
  footerLeft,
  footerRight,
  overlay = true,
  side = "right",
  triggerId,
  footerFull = false,
  push = false,
  closeOnOutside = overlay,
}: GlassDrawerProps) {
  const leftContent = footerLeft ?? (footerAlign === "left" ? footer : undefined);
  const rightContent =
    footerRight ?? (footerAlign === "left" ? undefined : footer);
  const placement = SIDE_CLASS[side];
  const box = useShellBox();
  const offset = push ? pushSize(side, box) : 0;
  useDrawerPush(push && open, side, offset);
  const sideRef = useRef(side);
  const panelRef = useRef<HTMLElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(open);
  const [motion, setMotion] = useState(true);
  const [parked, setParked] = useState(!open);

  useLayoutEffect(() => {
    if (sideRef.current !== side) {
      sideRef.current = side;
      setMotion(false);
      setShown(false);
      return;
    }
    setShown(open);
  }, [open, side]);

  useEffect(() => {
    if (motion) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setMotion(true);
        setShown(open);
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [motion, open]);

  useEffect(() => {
    if (shown) {
      setParked(false);
      return;
    }
    if (!motion) {
      setParked(true);
      return;
    }
    const timer = window.setTimeout(() => setParked(true), 240);
    return () => window.clearTimeout(timer);
  }, [shown, motion]);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!open || !layer) return;
    // Later-opened drawers sit last in the DOM so they stack above earlier ones.
    raiseLayer(layer);
  }, [open, side]);

  useEffect(() => {
    if (!open) return;
    const isTop = () => isTopLayer(layerRef.current);
    const isTrigger = (target: EventTarget | null) =>
      Boolean(triggerId) &&
      target instanceof Element &&
      Boolean(target.closest(`[data-drawer-trigger="${triggerId}"]`));
    let raiseOnClick = false;

    const onCapturePointerDown = (event: PointerEvent) => {
      raiseOnClick = isTrigger(event.target) && !isTop();
    };
    const onCaptureClick = (event: MouseEvent) => {
      const layer = layerRef.current;
      if (!layer || !isTrigger(event.target)) return;
      const raise = raiseOnClick || !isTop();
      raiseOnClick = false;
      if (!raise) return;
      event.preventDefault();
      event.stopPropagation();
      raiseLayer(layer);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      raiseOnClick = false;
      if (event.key === "Escape" && isTop()) onOpenChange(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnOutside || !isTop()) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      const element = target instanceof Element ? target : target.parentElement;
      if (isTrigger(element)) return;
      const layer = element?.closest("[role='dialog'], [role='listbox']");
      if (layer && layer !== panelRef.current) return;
      onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onCapturePointerDown, true);
    window.addEventListener("click", onCaptureClick, true);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onCapturePointerDown, true);
      window.removeEventListener("click", onCaptureClick, true);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onOpenChange, triggerId, closeOnOutside]);

  if (typeof document === "undefined" || (!open && parked)) return null;

  const panel = (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal={overlay}
      aria-hidden={!open}
      aria-label={title}
      className={cn(
        "absolute",
        motion ? "transition-transform duration-200 ease-out" : "transition-none",
        placement.panel,
        !overlay || ((side === "top" || side === "left") && open)
          ? "pointer-events-auto"
          : null,
        shown ? placement.open : placement.closed,
      )}
      style={panelStyle(side, box)}
    >
      <GlassSurface
        tint={0.4}
        radius={24}
        panel
        opacityVar="--glass-opacity-drawer"
        className="h-full"
        contentClassName="flex h-full min-h-0 flex-col pt-[var(--drawer-padding-top)] pr-[var(--drawer-padding-right)] pb-[var(--drawer-padding-bottom)] pl-[var(--drawer-padding-left)]"
      >
        <div className="mb-4 flex items-center justify-between gap-4 pr-2">
          <h2 className="text-base leading-6 font-semibold">{title}</h2>
          <GlassTooltip content="關閉">
          <GlassButton size="sm" aria-label="關閉" onClick={() => onOpenChange(false)}>
            <X className="size-4" />
          </GlassButton>
          </GlassTooltip>
        </div>
        <ScrollArea axis="y" flush className="min-h-0 flex-1" viewportClassName="h-full">
          <div className="grid gap-6 pr-2">{children}</div>
        </ScrollArea>
        {footerFull && footer ? (
          <div className="mt-4 min-w-0 shrink-0 pr-2">{footer}</div>
        ) : leftContent || rightContent ? (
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
  );

  return createPortal(
    <div
      ref={layerRef}
      data-drawer-layer={open ? "open" : "closed"}
      className={cn(
        "fixed inset-0",
        "z-40",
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
          aria-label="關閉抽屜"
          className={cn(
            "absolute inset-0 bg-black/24 transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => onOpenChange(false)}
        />
      ) : null}
      {side === "top" || side === "left" ? (
        <div
          className="pointer-events-none absolute overflow-hidden"
          style={{
            ...clipStyle(side, box),
            visibility: parked ? "hidden" : "visible",
          }}
        >
          {panel}
        </div>
      ) : (
        panel
      )}
    </div>,
    document.body,
  );
}
