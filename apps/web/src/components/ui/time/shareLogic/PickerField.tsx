import type { ReactNode, RefObject } from "react";
import { FieldFrame, formFieldId, type FormFieldChrome } from "@/components/ui/shareLogic/FormField";
import { PickerPopover } from "./PickerPopover";
import { PickerTrigger } from "./PickerTrigger";
import type { RangePart } from "./picker-selection";

type PickerFieldProps = FormFieldChrome & {
  id?: string;
  name?: string;
  disabled?: boolean;
  open: boolean;
  value: string;
  placeholder: string;
  icon: ReactNode;
  range?: boolean;
  size?: "sm" | "md";
  triggerRef: RefObject<HTMLDivElement | null>;
  onOpen: () => void;
  onChange: (value: string) => void;
  onCommit: () => void;
  onRangePart?: (part: RangePart | null) => void;
  onClose: () => void;
  children: ReactNode;
};

export function PickerField({
  label,
  hint,
  error,
  required,
  optional,
  span,
  id,
  name,
  disabled,
  open,
  value,
  placeholder,
  icon,
  range,
  size = "md",
  triggerRef,
  onOpen,
  onChange,
  onCommit,
  onRangePart,
  onClose,
  children,
}: PickerFieldProps) {
  const fieldId = formFieldId(id, name, label);
  const compact = size === "sm";

  const picker = (
    <>
      <PickerTrigger
        ref={triggerRef}
        id={fieldId}
        disabled={disabled}
        invalid={Boolean(error)}
        open={open}
        value={value}
        placeholder={placeholder}
        icon={icon}
        range={range}
        compact={compact}
        ariaLabel={compact ? label : undefined}
        onOpen={onOpen}
        onChange={onChange}
        onCommit={onCommit}
        onRangePart={onRangePart}
      />
      <PickerPopover open={open} anchorRef={triggerRef} onClose={onClose}>
        {children}
      </PickerPopover>
    </>
  );

  if (compact) return picker;

  return (
    <FieldFrame chrome={{ label, hint, error, required, optional, span }} fieldId={fieldId}>
      {picker}
    </FieldFrame>
  );
}
