import { useState, type InputHTMLAttributes } from "react";
import { Minus, Plus } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import { GlassInput } from "./glass-input";
import { FieldFrame, formFieldId, type FormFieldChrome } from "@/components/ui/shareLogic/FormField";

type NumberFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> &
  FormFieldChrome & {
    stepper?: boolean;
    value?: string | number;
    onValueChange?: (value: string) => void;
    onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"];
  };

function snapNumber(value: number, min?: number, max?: number) {
  let next = value;
  if (typeof min === "number") next = Math.max(min, next);
  if (typeof max === "number") next = Math.min(max, next);
  return next;
}

export function NumberField({
  label,
  hint,
  error,
  required,
  optional,
  span,
  stepper = true,
  id,
  value,
  defaultValue,
  min,
  max,
  step = 1,
  disabled,
  onValueChange,
  onChange,
  ...props
}: NumberFieldProps) {
  const fieldId = formFieldId(id, props.name, label);
  const numericMin = min === undefined ? undefined : Number(min);
  const numericMax = max === undefined ? undefined : Number(max);
  const numericStep = Number(step) || 1;
  const [internal, setInternal] = useState(defaultValue === undefined ? "" : String(defaultValue));
  const current = value === undefined ? internal : String(value);

  const emit = (next: string) => {
    if (value === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
  };

  const nudge = (direction: 1 | -1) => {
    const base = Number(current || 0);
    const safe = Number.isFinite(base) ? base : 0;
    const next = snapNumber(safe + direction * numericStep, numericMin, numericMax);
    emit(String(next));
  };

  return (
    <FieldFrame chrome={{ label, hint, error, required, optional, span }} fieldId={fieldId}>
      <GlassInput
        {...props}
        id={fieldId}
        type="number"
        inputMode="decimal"
        radius={16}
        aria-invalid={Boolean(error)}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) => {
          onChange?.(event);
          emit(event.target.value);
        }}
        trailing={
          stepper ? (
            <span className="flex items-center gap-2">
              <GlassTooltip content="減少">
              <GlassButton
                size="sm"
                aria-label="減少"
                disabled={disabled}
                onClick={() => nudge(-1)}
              >
                <Minus className="size-4" />
              </GlassButton>
              </GlassTooltip>
              <GlassTooltip content="增加">
              <GlassButton
                size="sm"
                aria-label="增加"
                disabled={disabled}
                onClick={() => nudge(1)}
              >
                <Plus className="size-4" />
              </GlassButton>
              </GlassTooltip>
            </span>
          ) : undefined
        }
      />
    </FieldFrame>
  );
}
