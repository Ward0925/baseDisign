import { ArrowLeftToLine, ArrowRightToLine } from "lucide-react";
import { GlassTooltip } from "@/components/ui/tooltip";
import {
  nextGlassTablePin,
  type GlassTablePinSide,
} from "./table-column-pin";

type TablePinCheckboxProps = {
  label: string;
  side: GlassTablePinSide;
  onChange: (side: GlassTablePinSide) => void;
};

const STATE_LABEL = {
  start: "已固定在左側，點擊改為固定在右側",
  end: "已固定在右側，點擊取消固定",
  none: "未固定，點擊固定在左側",
};

export function TablePinCheckbox({ label, side, onChange }: TablePinCheckboxProps) {
  const state = side || "none";
  return (
    <GlassTooltip content={STATE_LABEL[state]}>
    <button
      type="button"
      data-table-pin-toggle={state}
      aria-label={`固定${label}：${STATE_LABEL[state]}`}
      className="flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-foreground outline-none focus-visible:brightness-110"
      style={{
        width: "var(--table-pin-size)",
        height: "var(--table-pin-size)",
        background: side ? "var(--primary-glass-selected)" : "transparent",
        boxShadow: side
          ? "inset 0 0 0 1px rgba(255,255,255,0.56)"
          : "inset 0 0 0 1px var(--glass-focus)",
      }}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => onChange(nextGlassTablePin(side))}
    >
      {side === "start" ? <ArrowLeftToLine aria-hidden className="size-4" /> : null}
      {side === "end" ? <ArrowRightToLine aria-hidden className="size-4" /> : null}
    </button>
    </GlassTooltip>
  );
}
