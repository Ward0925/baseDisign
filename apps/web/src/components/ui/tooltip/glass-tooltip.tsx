import { Tooltip as TooltipPrimitive } from "radix-ui";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { GlassSurface, useGlassDark } from "@/components/ui/glass";
import { readCssPx, readSchemeToken } from "@/components/ui/shareLogic/css-token";
import { cn } from "@/shareLogic/utils";

type TooltipSide = "top" | "right" | "bottom" | "left";
type TooltipAlign = "start" | "center" | "end";

type GlassTooltipProps = {
  content?: ReactNode;
  children: ReactNode;
  side?: TooltipSide;
  block?: boolean;
};

const ENTER_DELAY = 100;
const LEAVE_DELAY = 100;
let nextTooltipId = 1;
const openTooltips: number[] = [];
const tooltipListeners = new Set<() => void>();

function emitTooltips() {
  for (const listener of tooltipListeners) listener();
}

function subscribeTooltips(listener: () => void) {
  tooltipListeners.add(listener);
  return () => {
    tooltipListeners.delete(listener);
  };
}

function activeTooltipId() {
  return openTooltips[openTooltips.length - 1] ?? 0;
}

function activateTooltip(id: number) {
  const index = openTooltips.indexOf(id);
  if (index >= 0) openTooltips.splice(index, 1);
  openTooltips.push(id);
  emitTooltips();
}

function deactivateTooltip(id: number) {
  const index = openTooltips.indexOf(id);
  if (index < 0) return;
  openTooltips.splice(index, 1);
  emitTooltips();
}

const OPPOSITE: Record<TooltipSide, TooltipSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export function pickTooltipSide(anchor: HTMLElement, bubble: HTMLElement, preferred: TooltipSide, gap: number): TooltipSide {
  const rect = anchor.getBoundingClientRect();
  const tip = bubble.getBoundingClientRect();
  const pad = 8;
  const space: Record<TooltipSide, number> = {
    top: rect.top - pad,
    bottom: window.innerHeight - rect.bottom - pad,
    left: rect.left - pad,
    right: window.innerWidth - rect.right - pad,
  };
  const need: Record<TooltipSide, number> = {
    top: tip.height + gap,
    bottom: tip.height + gap,
    left: tip.width + gap,
    right: tip.width + gap,
  };
  const vertical = preferred === "top" || preferred === "bottom";
  const cross: TooltipSide[] = vertical
    ? space.right >= space.left
      ? ["right", "left"]
      : ["left", "right"]
    : ["top", "bottom"];
  const order = [preferred, OPPOSITE[preferred], ...cross];
  return order.find((side) => space[side] >= need[side]) ?? order.reduce((best, side) => (space[side] > space[best] ? side : best));
}

export function pickTooltipAlign(anchor: HTMLElement, bubble: HTMLElement, side: TooltipSide): TooltipAlign {
  const rect = anchor.getBoundingClientRect();
  const tip = bubble.getBoundingClientRect();
  const pad = 8;
  if (side === "top" || side === "bottom") {
    const centerLeft = rect.left + rect.width / 2 - tip.width / 2;
    if (centerLeft + tip.width > window.innerWidth - pad) return "end";
    if (centerLeft < pad) return "start";
    return "center";
  }
  const centerTop = rect.top + rect.height / 2 - tip.height / 2;
  if (centerTop + tip.height > window.innerHeight - pad) return "end";
  if (centerTop < pad) return "start";
  return "center";
}

/** Glass hint shown on hover or focus. The pointer can move into the bubble to select the text. */
export function GlassTooltip({ content, children, side = "top", block = false }: GlassTooltipProps) {
  const anchor = useRef<HTMLSpanElement | null>(null);
  const bubble = useRef<HTMLDivElement | null>(null);
  const selecting = useRef(false);
  const closeTimer = useRef(0);
  const tooltipId = useRef(0);
  if (tooltipId.current === 0) tooltipId.current = nextTooltipId++;
  const [open, setOpen] = useState(false);
  const [bubbleNode, setBubbleNode] = useState<HTMLDivElement | null>(null);
  const [placedSide, setPlacedSide] = useState<TooltipSide>(side);
  const [placedAlign, setPlacedAlign] = useState<TooltipAlign>("center");
  const pageDark = useGlassDark();
  const activeId = useSyncExternalStore(subscribeTooltips, activeTooltipId, () => 0);
  const shown = open && activeId === tooltipId.current;

  const show = () => {
    setOpen(true);
    activateTooltip(tooltipId.current);
  };

  const hide = () => {
    setOpen(false);
    deactivateTooltip(tooltipId.current);
  };

  const heldOpen = () => {
    if (selecting.current) return true;
    if (anchor.current?.matches(":hover") || bubble.current?.matches(":hover")) return true;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !anchor.current?.contains(active)) return false;
    return active.matches(":focus-visible") || Boolean(anchor.current.querySelector(":focus-visible"));
  };

  const cancelClose = () => window.clearTimeout(closeTimer.current);

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      if (heldOpen()) return;
      hide();
    }, LEAVE_DELAY);
  };

  useEffect(() => {
    setPlacedSide(side);
  }, [side]);

  useEffect(() => {
    const endSelection = () => {
      if (!selecting.current) return;
      selecting.current = false;
      scheduleClose();
    };
    window.addEventListener("pointerup", endSelection);
    return () => {
      window.removeEventListener("pointerup", endSelection);
      window.clearTimeout(closeTimer.current);
      deactivateTooltip(tooltipId.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!shown || !anchor.current || !bubbleNode) return;
    const next = pickTooltipSide(anchor.current, bubbleNode, side, readCssPx("--tooltip-offset", 8));
    const nextAlign = pickTooltipAlign(anchor.current, bubbleNode, next);
    setPlacedSide((current) => (current === next ? current : next));
    setPlacedAlign((current) => (current === nextAlign ? current : nextAlign));
  }, [shown, side, content, bubbleNode]);

  if (content === undefined || content === null || content === "") return children;

  const scheme = pageDark ? "light" : "dark";
  const foreground = readSchemeToken(scheme, "--foreground", scheme === "dark" ? "oklch(0.96 0.006 250)" : "#141c28");

  const change = (next: boolean) => {
    if (next) {
      cancelClose();
      show();
      return;
    }
    if (heldOpen()) return;
    scheduleClose();
  };

  return (
    <TooltipPrimitive.Provider delayDuration={ENTER_DELAY}>
      <TooltipPrimitive.Root open={shown} onOpenChange={change}>
        <TooltipPrimitive.Trigger asChild>
          <span
            ref={anchor}
            tabIndex={-1}
            className={cn(block ? "block min-w-0" : "inline-flex max-w-full")}
            onFocusCapture={() => {
              cancelClose();
              show();
            }}
            onBlurCapture={(event) => {
              const next = event.relatedTarget;
              if (next instanceof Node && (event.currentTarget.contains(next) || bubble.current?.contains(next))) return;
              scheduleClose();
            }}
            onPointerLeave={() => {
              if (selecting.current) return;
              scheduleClose();
            }}
          >
            {children}
          </span>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            ref={(node) => {
              bubble.current = node;
              setBubbleNode(node);
            }}
            data-slot="tooltip"
            side={placedSide}
            align={placedAlign}
            sideOffset={readCssPx("--tooltip-offset", 8)}
            collisionPadding={8}
            className="z-[70] max-w-[var(--tooltip-max-width)] cursor-text outline-none select-text"
            onPointerEnter={() => {
              cancelClose();
              show();
            }}
            onPointerLeave={() => {
              if (selecting.current) return;
              scheduleClose();
            }}
            onPointerDown={() => {
              selecting.current = true;
              cancelClose();
            }}
          >
            <GlassSurface
              panel
              scheme={scheme}
              radius={16}
              opacityVar="--glass-opacity-card"
              contentClassName="px-[var(--tooltip-padding-px)] py-[var(--tooltip-padding-py)] text-base leading-6 break-words select-text"
              style={{ color: foreground, "--foreground": foreground } as CSSProperties}
            >
              {content}
            </GlassSurface>
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
