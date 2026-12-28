import {
  forwardRef,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { GlassSurface } from "@/components/ui/glass";
import {
  applyClickSelection,
  applyRangeSelection,
  placeCaretAtEnd,
  rangePartFromClick,
  type RangePart,
} from "./picker-selection";
import { cn } from "@/shareLogic/utils";

export type { RangePart };

type PickerTriggerProps = {
  id: string;
  value: string;
  placeholder: string;
  icon: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  open?: boolean;
  range?: boolean;
  compact?: boolean;
  ariaLabel?: string;
  onOpen: () => void;
  onChange: (value: string) => void;
  onCommit: () => void;
  onRangePart?: (part: RangePart | null) => void;
};

export const PickerTrigger = forwardRef<HTMLDivElement, PickerTriggerProps>(
  function PickerTrigger(
    {
      id,
      value,
      placeholder,
      icon,
      disabled,
      invalid,
      open,
      range = false,
      compact = false,
      ariaLabel,
      onOpen,
      onChange,
      onCommit,
      onRangePart,
    },
    ref,
  ) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const pointerFocusRef = useRef(false);
    const pendingPartRef = useRef<RangePart | null | undefined>(undefined);

    useLayoutEffect(() => {
      const input = inputRef.current;
      if (!open || !input || pendingPartRef.current === undefined) return;
      applyRangeSelection(input, pendingPartRef.current);
    }, [open]);

    const commitOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
      if (compact && event.key === "ArrowDown" && !open) {
        event.preventDefault();
        onOpen();
        return;
      }
      if (event.key !== "Enter") return;
      event.preventDefault();
      onCommit();
      event.currentTarget.blur();
    };

    const handleInputClick = (event: MouseEvent<HTMLInputElement>) => {
      const part = applyClickSelection(event.currentTarget, event.clientX, range);
      pendingPartRef.current = part;
      onRangePart?.(part);
      if (!open) onOpen();
    };

    return (
      <div
        ref={ref}
        className={cn("w-full", disabled ? "pointer-events-none opacity-50" : null)}
      >
        <GlassSurface
          tint={0.4}
          opacityVar="--glass-opacity-input"
          radius={compact ? 9999 : 16}
          className="group/picker-trigger relative"
        >
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200",
              open ? "opacity-100" : "group-focus-within/picker-trigger:opacity-100",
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
            onMouseDown={(event) => {
              if (disabled) return;
              if (event.target instanceof HTMLInputElement) {
                pointerFocusRef.current = true;
                const part = range ? rangePartFromClick(event.target, event.clientX) : null;
                pendingPartRef.current = part;
                onRangePart?.(part);
                return;
              }
              event.preventDefault();
              const input = inputRef.current;
              if (input) {
                input.focus();
                placeCaretAtEnd(input);
              }
              pendingPartRef.current = null;
              onRangePart?.(null);
              onOpen();
            }}
          >
            <span aria-hidden className="shrink-0 text-muted-foreground">
              {icon}
            </span>
            <input
              ref={inputRef}
              id={id}
              value={value}
              placeholder={placeholder}
              disabled={disabled}
              aria-label={ariaLabel}
              aria-invalid={invalid}
              aria-expanded={open}
              aria-haspopup="dialog"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-base leading-6 text-foreground outline-none placeholder:text-muted-foreground caret-foreground"
              onFocus={() => {
                if (!open && !compact) onOpen();
                if (!pointerFocusRef.current && inputRef.current) {
                  placeCaretAtEnd(inputRef.current);
                  onRangePart?.(null);
                }
                pointerFocusRef.current = false;
              }}
              onClick={handleInputClick}
              onChange={(event) => onChange(event.target.value)}
              onBlur={onCommit}
              onKeyDown={commitOnEnter}
            />
          </div>
        </GlassSurface>
      </div>
    );
  },
);
