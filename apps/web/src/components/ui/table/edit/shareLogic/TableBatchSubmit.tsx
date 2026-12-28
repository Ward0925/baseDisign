import { useState } from "react";
import { Send } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";

export function TableBatchSubmit({ count, onClick }: { count: number; onClick: () => void }) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const active = focused || hovered;
  return (
    <div
      className="pointer-events-none sticky z-20 h-0"
      style={{ bottom: "var(--table-batch-right)" }}
    >
      <div
        className="pointer-events-auto absolute rounded-full shadow-[0_8px_24px_rgb(20_28_40_/_0.16)]"
        style={{ right: "var(--table-batch-right)", bottom: "var(--table-batch-bottom)" }}
      >
        <GlassTooltip content="送出">
        <GlassButton
          aria-label="送出"
          tone={active ? "update" : undefined}
          selected={active || undefined}
          aria-pressed={undefined}
          onClick={onClick}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={
            active
              ? { boxShadow: "0 0 0 2px var(--glass-focus), 0 0 16px var(--glass-focus)" }
              : undefined
          }
        >
          <Send className="size-4 text-[var(--update)]" />
        </GlassButton>
        </GlassTooltip>
        {count > 0 ? (
          <span
            aria-hidden
            className="pointer-events-none absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-base leading-6"
            style={{
              background: "var(--glass-indicator)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 10px rgba(0,0,0,0.18)",
            }}
          >
            {count}
          </span>
        ) : null}
      </div>
    </div>
  );
}
