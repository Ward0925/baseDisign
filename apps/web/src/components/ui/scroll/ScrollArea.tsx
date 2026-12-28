import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { readCssPx } from "@/components/ui/shareLogic/css-token";
import { cn } from "@/shareLogic/utils";

function scrollSize() {
  return readCssPx("--scroll-size", 8);
}
function scrollInset() {
  return readCssPx("--scroll-inset", 8);
}
function thumbMin() {
  return readCssPx("--scroll-thumb-min", 32);
}
function dragThreshold() {
  return readCssPx("--scroll-drag-threshold", 8);
}

type ScrollAxis = "x" | "y" | "both";

type ScrollAreaProps = {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  viewportStyle?: CSSProperties;
  axis?: ScrollAxis;
  scrollbar?: "auto" | "hidden";
  flush?: boolean;
  /** Content areas keep this off so text can be selected. */
  dragScroll?: boolean;
  viewportRef?: Ref<HTMLDivElement>;
  /** Keeps the Y scrollbar spacing outside the viewport so content is clipped at its edge. */
  outerGutter?: boolean;
};

type Metrics = {
  canX: boolean;
  canY: boolean;
  thumbX: number;
  thumbY: number;
  offsetX: number;
  offsetY: number;
};

const EMPTY_METRICS: Metrics = {
  canX: false,
  canY: false,
  thumbX: 0,
  thumbY: 0,
  offsetX: 0,
  offsetY: 0,
};

export function ScrollArea({
  children,
  className,
  viewportClassName,
  viewportStyle,
  axis = "both",
  scrollbar = "auto",
  flush = false,
  dragScroll = false,
  viewportRef: viewportRefProp,
  outerGutter = false,
}: ScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackXRef = useRef<HTMLDivElement | null>(null);
  const trackYRef = useRef<HTMLDivElement | null>(null);

  const setViewportNode = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      if (!viewportRefProp) return;
      if (typeof viewportRefProp === "function") {
        viewportRefProp(node);
        return;
      }
      viewportRefProp.current = node;
    },
    [viewportRefProp],
  );
  const suppressClickRef = useRef(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
    moved: boolean;
  } | null>(null);
  const thumbDragRef = useRef<{
    axis: "x" | "y";
    pointerId: number;
    start: number;
    scroll: number;
  } | null>(null);
  const [metrics, setMetrics] = useState<Metrics>(EMPTY_METRICS);
  const [dragging, setDragging] = useState(false);

  const allowX = axis !== "y";
  const allowY = axis !== "x";
  const showScrollbar = scrollbar === "auto";
  const overlay = flush;
  const gutterY =
    showScrollbar && metrics.canY && !flush && !outerGutter ? scrollSize() + scrollInset() : 0;

  const updateMetrics = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    const canX = allowX && viewport.scrollWidth - viewport.clientWidth > 1;
    const canY = allowY && viewport.scrollHeight - viewport.clientHeight > 1;
    const trackX = Math.max(
      trackXRef.current?.clientWidth ||
        viewport.clientWidth - scrollInset() * 2 - (canY ? scrollSize() : 0),
      0,
    );
    const trackY = Math.max(
      trackYRef.current?.clientHeight ||
        viewport.clientHeight - scrollInset() * 2 - (canX ? scrollSize() : 0),
      0,
    );
    const thumbX = canX
      ? Math.max(thumbMin(), (viewport.clientWidth / viewport.scrollWidth) * trackX)
      : 0;
    const thumbY = canY
      ? Math.max(thumbMin(), (viewport.clientHeight / viewport.scrollHeight) * trackY)
      : 0;
    const maxScrollX = Math.max(viewport.scrollWidth - viewport.clientWidth, 1);
    const maxScrollY = Math.max(viewport.scrollHeight - viewport.clientHeight, 1);
    const offsetX = canX
      ? (viewport.scrollLeft / maxScrollX) * Math.max(trackX - thumbX, 0)
      : 0;
    const offsetY = canY
      ? (viewport.scrollTop / maxScrollY) * Math.max(trackY - thumbY, 0)
      : 0;

    setMetrics({ canX, canY, thumbX, thumbY, offsetX, offsetY });
  }, [allowX, allowY]);

  const isOwnEvent = useCallback((target: EventTarget | null) => {
    const viewport = viewportRef.current;
    if (!viewport || !(target instanceof Element)) {
      return false;
    }

    return target.closest(".scroll-area-viewport") === viewport;
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    updateMetrics();

    const observer = new ResizeObserver(() => updateMetrics());
    observer.observe(viewport);
    if (rootRef.current) observer.observe(rootRef.current);
    if (viewport.firstElementChild) {
      observer.observe(viewport.firstElementChild);
    }

    if (trackXRef.current) observer.observe(trackXRef.current);
    if (trackYRef.current) observer.observe(trackYRef.current);
    const onScroll = () => updateMetrics();
    viewport.addEventListener("scroll", onScroll, { passive: true });

    const onWheel = (event: WheelEvent) => {
      if (!isOwnEvent(event.target)) {
        return;
      }

      const canScrollX = allowX && viewport.scrollWidth - viewport.clientWidth > 1;
      const canScrollY = allowY && viewport.scrollHeight - viewport.clientHeight > 1;
      if (!canScrollX && !canScrollY) {
        return;
      }

      let deltaX = event.deltaX;
      let deltaY = event.deltaY;

      if (event.shiftKey && canScrollX) {
        deltaX += deltaY;
        deltaY = 0;
      } else if (!canScrollY && canScrollX) {
        deltaX += deltaY;
        deltaY = 0;
      } else if (!canScrollX) {
        deltaX = 0;
      }

      if (!canScrollY) {
        deltaY = 0;
      }

      if (deltaX === 0 && deltaY === 0) {
        return;
      }

      const atStartX = viewport.scrollLeft <= 0 && deltaX < 0;
      const atEndX =
        viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1 && deltaX > 0;
      const atStartY = viewport.scrollTop <= 0 && deltaY < 0;
      const atEndY =
        viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1 && deltaY > 0;
      const blockedX = deltaX !== 0 && (atStartX || atEndX);
      const blockedY = deltaY !== 0 && (atStartY || atEndY);

      if ((deltaX === 0 || blockedX) && (deltaY === 0 || blockedY)) {
        return;
      }

      event.preventDefault();
      viewport.scrollLeft += deltaX;
      viewport.scrollTop += deltaY;
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("wheel", onWheel);
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, [allowX, allowY, isOwnEvent, updateMetrics]);

  function onViewportPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragScroll || event.button !== 0 || !isOwnEvent(event.target)) {
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    if (
      event.target instanceof Element &&
      event.target.closest("input, textarea, select, [role='slider']")
    ) {
      return;
    }

    const canScrollX = allowX && viewport.scrollWidth - viewport.clientWidth > 1;
    const canScrollY = allowY && viewport.scrollHeight - viewport.clientHeight > 1;
    if (!canScrollX && !canScrollY) {
      return;
    }

    suppressClickRef.current = false;
    dragCleanupRef.current?.();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: viewport.scrollLeft,
      scrollTop: viewport.scrollTop,
      moved: false,
    };

    const onWindowMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      const currentViewport = viewportRef.current;
      if (!drag || !currentViewport || drag.pointerId !== moveEvent.pointerId) {
        return;
      }

      const deltaX = moveEvent.clientX - drag.startX;
      const deltaY = moveEvent.clientY - drag.startY;
      if (!drag.moved && Math.hypot(deltaX, deltaY) < dragThreshold()) {
        return;
      }

      if (!drag.moved) {
        drag.moved = true;
        suppressClickRef.current = true;
        setDragging(true);
        try {
          currentViewport.setPointerCapture(moveEvent.pointerId);
        } catch {
          // Synthetic or already-released pointers cannot be captured.
        }
      }

      moveEvent.preventDefault();
      if (allowX) {
        currentViewport.scrollLeft = drag.scrollLeft - deltaX;
      }
      if (allowY) {
        currentViewport.scrollTop = drag.scrollTop - deltaY;
      }
    };

    const onWindowUp = (upEvent: PointerEvent) => {
      const drag = dragRef.current;
      const currentViewport = viewportRef.current;
      if (!drag || drag.pointerId !== upEvent.pointerId) {
        return;
      }

      if (currentViewport?.hasPointerCapture(upEvent.pointerId)) {
        currentViewport.releasePointerCapture(upEvent.pointerId);
      }

      dragRef.current = null;
      setDragging(false);
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
      if (suppressClickRef.current) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    window.addEventListener("pointermove", onWindowMove, { passive: false });
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  function onThumbPointerDown(axisName: "x" | "y", event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    thumbDragRef.current = {
      axis: axisName,
      pointerId: event.pointerId,
      start: axisName === "x" ? event.clientX : event.clientY,
      scroll: axisName === "x" ? viewport.scrollLeft : viewport.scrollTop,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onThumbPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = thumbDragRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport || drag.pointerId !== event.pointerId) {
      return;
    }

    if (drag.axis === "x") {
      const track = Math.max(
        trackXRef.current?.clientWidth ||
          viewport.clientWidth - scrollInset() * 2 - (metrics.canY ? scrollSize() : 0),
        1,
      );
      const maxScroll = Math.max(viewport.scrollWidth - viewport.clientWidth, 1);
      const travel = Math.max(track - metrics.thumbX, 1);
      viewport.scrollLeft = drag.scroll + ((event.clientX - drag.start) / travel) * maxScroll;
      return;
    }

    const track = Math.max(
      trackYRef.current?.clientHeight ||
        viewport.clientHeight - scrollInset() * 2 - (metrics.canX ? scrollSize() : 0),
      1,
    );
    const maxScroll = Math.max(viewport.scrollHeight - viewport.clientHeight, 1);
    const travel = Math.max(track - metrics.thumbY, 1);
    viewport.scrollTop = drag.scroll + ((event.clientY - drag.start) / travel) * maxScroll;
  }

  function onThumbPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = thumbDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    thumbDragRef.current = null;
  }

  function onTrackPointerDown(axisName: "x" | "y", event: ReactPointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (axisName === "x") {
      const ratio = (event.clientX - rect.left) / Math.max(rect.width, 1);
      viewport.scrollLeft = ratio * (viewport.scrollWidth - viewport.clientWidth);
      return;
    }

    const ratio = (event.clientY - rect.top) / Math.max(rect.height, 1);
    viewport.scrollTop = ratio * (viewport.scrollHeight - viewport.clientHeight);
  }

  const yTrack = showScrollbar && metrics.canY ? (
    <div
      ref={trackYRef}
      className="scroll-area-track scroll-area-track-y"
      role="scrollbar"
      aria-orientation="vertical"
      aria-label="上下捲動"
      aria-valuemin={0}
      aria-valuemax={100}
      style={
        overlay
          ? {
              top: scrollInset(),
              right: flush ? 0 : scrollInset(),
              bottom: scrollInset() + (metrics.canX ? scrollSize() : 0),
              width: scrollSize(),
            }
          : {
              position: "relative",
              width: scrollSize(),
              alignSelf: "stretch",
              marginTop: scrollInset(),
              marginBottom: scrollInset(),
              marginLeft: outerGutter ? scrollInset() * 2 : scrollInset(),
              flexShrink: 0,
            }
      }
      onPointerDown={(event) => onTrackPointerDown("y", event)}
    >
      <div
        className="scroll-area-thumb"
        style={{ height: metrics.thumbY, transform: `translateY(${metrics.offsetY}px)` }}
        onPointerDown={(event) => onThumbPointerDown("y", event)}
        onPointerMove={onThumbPointerMove}
        onPointerUp={onThumbPointerUp}
        onPointerCancel={onThumbPointerUp}
      />
    </div>
  ) : null;

  const xTrack = showScrollbar && metrics.canX ? (
    <div
      ref={trackXRef}
      className="scroll-area-track scroll-area-track-x"
      role="scrollbar"
      aria-orientation="horizontal"
      aria-label="左右捲動"
      aria-valuemin={0}
      aria-valuemax={100}
      style={
        overlay
          ? {
              left: scrollInset(),
              right: scrollInset() + (metrics.canY ? scrollSize() : 0),
              bottom: scrollInset(),
              height: scrollSize(),
            }
          : {
              position: "relative",
              height: scrollSize(),
              marginTop: 0,
              marginBottom: scrollInset(),
              marginLeft: scrollInset(),
              marginRight:
                outerGutter && metrics.canY
                  ? scrollSize() + scrollInset() * 3
                  : scrollInset(),
              flexShrink: 0,
            }
      }
      onPointerDown={(event) => onTrackPointerDown("x", event)}
    >
      <div
        className="scroll-area-thumb"
        style={{ width: metrics.thumbX, transform: `translateX(${metrics.offsetX}px)` }}
        onPointerDown={(event) => onThumbPointerDown("x", event)}
        onPointerMove={onThumbPointerMove}
        onPointerUp={onThumbPointerUp}
        onPointerCancel={onThumbPointerUp}
      />
    </div>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative min-h-0 min-w-0",
        overlay ? null : "flex flex-col",
        className,
      )}
    >
      <div className={cn(overlay ? "contents" : "flex min-h-0 min-w-0 flex-1")}>
        <div
          ref={setViewportNode}
          className={cn(
            "scroll-area-viewport h-full w-full",
            overlay ? null : "min-h-0 min-w-0 flex-1",
            allowX && allowY
              ? "overflow-auto"
              : allowX
                ? "overflow-x-auto overflow-y-hidden"
                : "overflow-x-hidden overflow-y-auto",
            dragging ? "cursor-grabbing select-none" : null,
            viewportClassName,
          )}
          style={{
            ...viewportStyle,
            ...(gutterY ? { paddingRight: gutterY } : null),
          }}
          onPointerDown={dragScroll ? onViewportPointerDown : undefined}
          onClickCapture={dragScroll ? onClickCapture : undefined}
        >
          {children}
        </div>
        {overlay ? null : yTrack}
      </div>

      {overlay ? yTrack : null}
      {xTrack}
    </div>
  );
}
