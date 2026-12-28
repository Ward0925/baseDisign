import { useState } from "react";
import { GlassInput, GlassTooltip } from "@/components/ui";

export function EditorNumberInput({
  id,
  value,
  min,
  max,
  step = 1,
  options,
  unit,
  onValueChange,
}: {
  id: string;
  value: string;
  min: number;
  max?: number;
  step?: number;
  /** When set, only these values apply while typing; other input snaps on commit. */
  options?: readonly number[];
  unit?: string;
  onValueChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<{ text: string; base: string } | null>(null);
  const shown = draft && draft.base === value ? draft.text : value;

  const commit = () => {
    if (draft && draft.base === value) {
      const parsed = Number.parseFloat(draft.text);
      if (Number.isFinite(parsed)) {
        const bounded = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, parsed));
        if (String(Math.round(bounded)) !== value) onValueChange(bounded);
      }
    }
    setDraft(null);
  };

  const hint = options ? `可用值：${options.join("、")}` : undefined;

  return (
    <GlassTooltip block content={hint}>
    <GlassInput
      id={id}
      size="sm"
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      step={step}
      value={shown}
      trailing={unit ? <span className="text-base leading-6 text-muted-foreground">{unit}</span> : undefined}
      onChange={(event) => {
        const next = event.target.value;
        const parsed = Number.parseFloat(next);
        const inRange = Number.isFinite(parsed) && parsed >= min && (max === undefined || parsed <= max);
        if (inRange && (!options || options.includes(parsed))) {
          setDraft({ text: next, base: String(Math.round(parsed)) });
          onValueChange(parsed);
        } else {
          setDraft({ text: next, base: value });
        }
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          commit();
          event.currentTarget.blur();
        }
      }}
    />
    </GlassTooltip>
  );
}
