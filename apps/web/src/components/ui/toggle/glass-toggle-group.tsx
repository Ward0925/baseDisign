"use client";

import {
  type ComponentProps,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { GlassSurface } from "@/components/ui/glass";
import { cn } from "@/shareLogic/utils";

interface ToggleCtx {
  value: string;
  setValue: (v: string) => void;
  compact: boolean;
}
const ToggleContext = createContext<ToggleCtx>({
  value: "",
  setValue: () => undefined,
  compact: false,
});

interface GlassToggleGroupProps extends Omit<ComponentProps<"div">, "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  tint?: number;
  /** Compact bar matches sm icon buttons: 32px tall, items closer together. */
  compact?: boolean;
  children?: ReactNode;
}

/** A segmented control — a frosted bar with a sliding glass indicator. */
export function GlassToggleGroup({
  value: controlled,
  defaultValue = "",
  onValueChange,
  tint = 0.4,
  compact = false,
  className,
  children,
  ...props
}: GlassToggleGroupProps) {
  const [internal, setInternal] = useState(defaultValue);
  const active = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (v: string) => {
      if (controlled === undefined) setInternal(v);
      onValueChange?.(v);
    },
    [controlled, onValueChange],
  );
  const ctx = useMemo(() => ({ value: active, setValue, compact }), [active, compact, setValue]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const indicator = useRef<HTMLDivElement | null>(null);

  const place = useCallback(() => {
    const list = listRef.current;
    const ind = indicator.current;
    if (!list || !ind) return;
    const el = list.querySelector<HTMLElement>(`[data-toggle][data-value="${CSS.escape(active)}"]`);
    if (!el) { ind.style.opacity = "0"; return; }
    const compactInset = Number.parseFloat(
      getComputedStyle(list).getPropertyValue("--toggle-compact-inset"),
    );
    const inset = compact ? (Number.isFinite(compactInset) ? compactInset : 4) : 0;
    ind.style.opacity = "1";
    ind.style.width = `${Math.max(el.offsetWidth - inset * 2, 0)}px`;
    ind.style.transform = `translateX(${el.offsetLeft + inset}px)`;
  }, [active, compact]);

  useLayoutEffect(() => { place(); }, [place]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [place]);

  return (
    <ToggleContext.Provider value={ctx}>
      <GlassSurface
        tint={tint}
        opacityVar="--glass-opacity-toggle"
        radius={9999}
        className={cn(
          "relative inline-flex",
          compact ? "h-[var(--toggle-compact-height,2rem)] p-0" : "px-[var(--toggle-padding-px)] py-[var(--toggle-padding-py)]",
          className,
        )}
        {...props}
      >
        <div
          ref={indicator}
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-0 rounded-full",
            compact
              ? "top-[var(--toggle-compact-inset,0.25rem)] h-[calc(var(--toggle-compact-height,2rem)-2*var(--toggle-compact-inset,0.25rem))]"
              : "inset-y-0",
          )}
          style={{
            width: 0,
            opacity: 0,
            background: "var(--glass-indicator)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 10px rgba(0,0,0,0.18)",
            transition: "transform 0.28s cubic-bezier(0.22,1.15,0.36,1.06), width 0.28s cubic-bezier(0.22,1.15,0.36,1.06), opacity 0.15s",
          }}
        />
        <div
          ref={listRef}
          role="group"
          className={cn(
            "relative flex items-center",
            compact ? "h-[var(--toggle-compact-height,2rem)] gap-0" : "gap-[var(--toggle-gap)]",
          )}
        >
          {children}
        </div>
      </GlassSurface>
    </ToggleContext.Provider>
  );
}

interface GlassToggleItemProps extends ComponentProps<"button"> {
  value: string;
}

export function GlassToggleItem({ value, children, className, ...props }: GlassToggleItemProps) {
  const { value: active, setValue, compact } = useContext(ToggleContext);
  const on = active === value;
  return (
    <button
      type="button"
      data-toggle
      data-value={value}
      aria-pressed={on}
      className={cn(
        "relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full text-base leading-6 font-medium outline-none transition-colors duration-200",
        compact
          ? "h-[var(--toggle-compact-height)] px-4"
          : "h-[var(--toggle-item-height)] px-[var(--toggle-item-px)]",
        on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
      onClick={() => setValue(value)}
      {...props}
    >
      {children}
    </button>
  );
}
