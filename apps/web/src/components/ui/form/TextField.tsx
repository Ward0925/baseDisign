import type { InputHTMLAttributes } from "react";
import { GlassInput } from "./glass-input";
import { FieldFrame, formFieldId, type FormFieldChrome } from "@/components/ui/shareLogic/FormField";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & FormFieldChrome;

export function TextField({
  label,
  hint,
  error,
  required,
  optional,
  span,
  id,
  ...props
}: TextFieldProps) {
  const fieldId = formFieldId(id, props.name, label);

  return (
    <FieldFrame chrome={{ label, hint, error, required, optional, span }} fieldId={fieldId}>
      <GlassInput
        id={fieldId}
        radius={16}
        aria-invalid={Boolean(error)}
        required={required}
        {...props}
      />
    </FieldFrame>
  );
}
