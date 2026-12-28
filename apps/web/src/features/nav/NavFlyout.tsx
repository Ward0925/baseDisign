import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { GlassSurface, ScrollArea } from "@/components/ui";
import { cn } from "@/shareLogic/utils";
import { FlyoutChainContext, useFlyoutChain } from "./shareLogic/flyout-chain";
import { groupContainsPath, type NavGroup, type NavNode, type NavPage } from "./shareLogic/menu";
import { useFlyoutDismiss, useFlyoutHover, useFlyoutSlot } from "./shareLogic/useFlyoutHover";

const VIEWPORT_GAP = 8;
const FLYOUT_MIN_WIDTH = 192;

type FlyoutSide = "right" | "bottom";

type NavFlyoutProps = {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  side: FlyoutSide;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  children: ReactNode;
};

export function NavFlyout({
  open,
  anchorRef,
  side,
  onMouseEnter,
  onMouseLeave,
  children,
}: NavFlyoutProps) {
  const chain = useFlyoutChain();
  const flyoutRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }

    setVisible(false);
    setMounted(false);
    setReady(false);
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted) {
      return;
    }

    function updatePosition() {
      const anchor = anchorRef.current;
      const flyout = flyoutRef.current;
      if (!anchor) {
        return;
      }

      const rect = anchor.getBoundingClientRect();
      const width = flyout?.offsetWidth ?? FLYOUT_MIN_WIDTH;
      const height = flyout?.offsetHeight ?? 0;
      let top = side === "right" ? rect.top : rect.bottom;
      let left = side === "right" ? rect.right : rect.left;

      if (side === "right") {
        if (left + width + VIEWPORT_GAP > window.innerWidth) {
          left = rect.left - width;
        }
        if (top + height + VIEWPORT_GAP > window.innerHeight) {
          top = window.innerHeight - height - VIEWPORT_GAP;
        }
      } else {
        if (left + width + VIEWPORT_GAP > window.innerWidth) {
          left = window.innerWidth - width - VIEWPORT_GAP;
        }
        if (top + height + VIEWPORT_GAP > window.innerHeight) {
          top = rect.top - height;
        }
      }

      const nextTop = Math.max(VIEWPORT_GAP, top);
      const nextLeft = Math.max(VIEWPORT_GAP, left);
      setCoords((current) =>
        current.top === nextTop && current.left === nextLeft
          ? current
          : { top: nextTop, left: nextLeft },
      );
    }

    updatePosition();
    setReady(true);
    const frame = window.requestAnimationFrame(() => {
      if (open) {
        setVisible(true);
      }
    });

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchorRef, mounted, open, side]);

  if (!mounted) {
    return null;
  }

  return createPortal(
    <div
      ref={flyoutRef}
      className={cn(
        "nav-flyout fixed z-50",
        side === "right" ? "pl-2" : "pt-2",
        visible && ready ? "nav-flyout-open" : "nav-flyout-closed",
      )}
      style={{
        top: coords.top,
        left: coords.left,
        visibility: ready && visible ? "visible" : "hidden",
      }}
      onPointerEnter={() => {
        chain?.enter();
        onMouseEnter();
      }}
      onPointerLeave={() => {
        chain?.leave();
        onMouseLeave();
      }}
    >
      <GlassSurface tint={0.4} radius={24} panel opacityVar="--glass-opacity-flyout" className="min-w-48" contentClassName="p-2">
        <div className="nav-flyout-body">
          <ScrollArea
            axis="y"
            scrollbar="hidden"
            dragScroll
            className="max-h-96"
            viewportClassName="max-h-96"
          >
            <div className="grid min-w-48 gap-2">{children}</div>
          </ScrollArea>
        </div>
      </GlassSurface>
    </div>,
    document.body,
  );
}

export function FlyoutMenu({ nodes, depth = 1 }: { nodes: NavNode[]; depth?: number }) {
  return (
    <>
      {nodes.map((node) =>
        node.kind === "page" ? (
          <FlyoutPageLink key={node.id} node={node} />
        ) : (
          <FlyoutGroup key={node.id} group={node} depth={depth} />
        ),
      )}
    </>
  );
}

function FlyoutPageLink({ node }: { node: NavPage }) {
  const Icon = node.icon;

  return (
    <NavLink
      to={node.path}
      end={node.path === "/"}
      className={({ isActive }) =>
        cn(
          "nav-item flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 text-base leading-6 transition-colors",
          isActive ? "nav-item-active" : null,
        )
      }
    >
      <Icon className="size-4 shrink-0" />
      <span className="whitespace-nowrap">{node.label}</span>
    </NavLink>
  );
}

function FlyoutGroup({ group, depth }: { group: NavGroup; depth: number }) {
  const { pathname } = useLocation();
  const parentChain = useFlyoutChain();
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const flyout = useFlyoutHover();
  useFlyoutSlot(depth, flyout.open, flyout.closeNow);
  useFlyoutDismiss(flyout.open, triggerRef, flyout.closeNow);
  const Icon = group.icon;
  const active = groupContainsPath(group, pathname);

  function enter() {
    parentChain?.enter();
    flyout.openNow();
  }

  function leave() {
    flyout.closeSoon();
    parentChain?.leave();
  }

  return (
    <FlyoutChainContext.Provider value={{ enter, leave }}>
      <div ref={triggerRef} onPointerEnter={enter} onPointerLeave={leave}>
        <button
          type="button"
          aria-expanded={flyout.open}
          aria-haspopup="menu"
          className={cn(
            "nav-item flex min-h-12 w-full items-center gap-2 rounded-2xl px-4 py-2 text-left text-base leading-6 transition-colors",
            active || flyout.open ? "nav-item-group" : null,
          )}
          onClick={flyout.openNow}
          onFocus={enter}
        >
          <Icon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 whitespace-nowrap">{group.label}</span>
          <ChevronRight
            className={cn(
              "size-4 shrink-0 transition-transform duration-200",
              flyout.open ? "translate-x-1" : null,
            )}
          />
        </button>
        <NavFlyout
          open={flyout.open}
          anchorRef={triggerRef}
          side="right"
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          <FlyoutMenu nodes={group.children} depth={depth + 1} />
        </NavFlyout>
      </div>
    </FlyoutChainContext.Provider>
  );
}
