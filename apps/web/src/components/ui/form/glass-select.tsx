"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { GlassSurface } from "@/components/ui/glass";
import { ScrollArea } from "@/components/ui/scroll";
import { placeSelectMenu } from "@/components/ui/shareLogic/select-menu";
import { cn } from "@/shareLogic/utils";

export type GlassSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type GlassSelectBaseProps = {
  id?: string;
  options: GlassSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  invalid?: boolean;
  className?: string;
  size?: "sm" | "md";
  "aria-label"?: string;
};

type GlassSelectSingleProps = GlassSelectBaseProps & {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

type GlassSelectMultipleProps = GlassSelectBaseProps & {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type GlassSelectProps = GlassSelectSingleProps | GlassSelectMultipleProps;

function asArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : value ? [value] : [];
}

export function GlassSelect(props: GlassSelectProps) {
  const {
    id,
    options,
    placeholder = "請選擇",
    disabled = false,
    searchable = false,
    invalid = false,
    className,
    size = "md",
    "aria-label": ariaLabel,
  } = props;
  const compact = size === "sm";
  const multiple = props.multiple === true;
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 256 });
  const [internal, setInternal] = useState<string[]>(
    asArray(props.defaultValue as string | string[] | undefined),
  );
  const selected = props.value !== undefined ? asArray(props.value as string | string[]) : internal;

  const selectedOptions = options.filter((option) => selected.includes(option.value));
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!searchable || !keyword) return options;
    return options.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [options, query, searchable]);

  const commit = (next: string[]) => {
    if (props.value === undefined) {
      setInternal(next);
    }
    if (multiple) {
      (props as GlassSelectMultipleProps).onValueChange?.(next);
      return;
    }
    (props as GlassSelectSingleProps).onValueChange?.(next[0] ?? "");
  };

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      setCoords(
        placeSelectMenu(rect, {
          width: menu?.offsetWidth ?? rect.width,
          height: menu?.offsetHeight ?? 0,
        }),
      );
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    const observer = new MutationObserver(updatePosition);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      observer.disconnect();
    };
  }, [open, filtered.length, query]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      close();
    }

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleValue = (value: string) => {
    if (multiple) {
      const next = selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value];
      commit(next);
      return;
    }
    commit([value]);
    close();
    triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  };

  const summary =
    selectedOptions.length === 0
      ? placeholder
      : multiple
        ? selectedOptions.map((option) => option.label).join("、")
        : selectedOptions[0]?.label;

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        aria-label={ariaLabel}
        className={cn(
          "relative w-full text-left outline-none disabled:pointer-events-none disabled:opacity-50",
        )}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
      >
        <GlassSurface
          tint={0.4}
          opacityVar="--glass-opacity-input"
          radius={compact ? 9999 : 16}
          className="group/glass-select relative"
        >
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200",
              open ? "opacity-100" : "group-focus-within/glass-select:opacity-100",
            )}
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
            {multiple && selectedOptions.length > 0 ? (
              <span className="flex min-w-0 flex-1 flex-wrap gap-2">
                {selectedOptions.map((option) => (
                  <span
                    key={option.value}
                    className="inline-flex h-[var(--select-chip-height)] items-center gap-2 rounded-full px-4 text-base leading-6"
                    style={{ background: "var(--primary-glass-selected)" }}
                  >
                    {option.label}
                    <span
                      role="button"
                      tabIndex={-1}
                      aria-label={`移除 ${option.label}`}
                      className="inline-flex size-4 items-center justify-center"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleValue(option.value);
                      }}
                    >
                      <X className="size-4" />
                    </span>
                  </span>
                ))}
              </span>
            ) : (
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-base leading-6",
                  compact ? "text-center" : null,
                  selectedOptions.length === 0 ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {summary}
              </span>
            )}
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </div>
        </GlassSurface>
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              data-glass-popup=""
              className="fixed z-50"
              style={{ top: coords.top, left: coords.left, width: coords.width }}
            >
              <GlassSurface
                tint={0.4}
                radius={24}
                panel
                opacityVar="--glass-opacity-card"
                contentClassName="grid gap-2 p-2"
              >
                {searchable ? (
                  <label className="flex min-h-12 items-center gap-2 px-4">
                    <Search className="size-4 shrink-0 text-muted-foreground" />
                    <input
                      ref={searchRef}
                      value={query}
                      placeholder="查詢選項"
                      className="w-full bg-transparent text-base leading-6 text-foreground outline-none placeholder:text-muted-foreground"
                      onChange={(event) => setQuery(event.target.value)}
                    />
                  </label>
                ) : null}
                <ScrollArea
                  axis="y"
                  className="max-h-64"
                  viewportClassName="h-auto max-h-64"
                >
                  <div
                    role="listbox"
                    aria-multiselectable={multiple}
                    className="grid gap-[var(--select-option-gap)] pr-2"
                  >
                    {filtered.length === 0 ? (
                      <p className="px-4 py-2 text-base leading-6 text-muted-foreground">沒有符合的選項</p>
                    ) : (
                      filtered.map((option) => {
                        const active = selected.includes(option.value);
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="option"
                            aria-selected={active}
                            disabled={option.disabled}
                            className={cn(
                              "relative flex w-full items-center justify-between gap-[var(--select-option-icon-gap)] rounded-[var(--select-option-radius)] px-[var(--select-option-px)] text-left text-base leading-6",
                              option.disabled ? "pointer-events-none opacity-50" : null,
                            )}
                            style={{
                              minHeight: active
                                ? "max(var(--select-option-height), var(--select-option-selected-height))"
                                : "var(--select-option-height)",
                            }}
                            onClick={() => toggleValue(option.value)}
                          >
                            {active ? (
                              <span
                                aria-hidden
                                className="pointer-events-none absolute inset-x-0 top-1/2 h-[var(--select-option-selected-height)] -translate-y-1/2 rounded-[inherit]"
                                style={{ background: "var(--primary-glass-selected)" }}
                              />
                            ) : null}
                            <span className="relative min-w-0 truncate">{option.label}</span>
                            {active ? (
                              <Check
                                className="relative shrink-0"
                                style={{
                                  width: "var(--select-option-icon-size)",
                                  height: "var(--select-option-icon-size)",
                                }}
                              />
                            ) : null}
                          </button>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </GlassSurface>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
