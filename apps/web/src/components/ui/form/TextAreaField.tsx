import type { TextareaHTMLAttributes } from "react";
import { GlassTextarea } from "./glass-textarea";
import { FieldFrame, formFieldId, type FormFieldChrome } from "@/components/ui/shareLogic/FormField";

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FormFieldChrome;

export function TextAreaField({
  label,
  hint,
  error,
  required,
  optional,
  span = "full",
  id,
  ...props
}: TextAreaFieldProps) {
  const fieldId = formFieldId(id, props.name, label);

  return (
    <FieldFrame chrome={{ label, hint, error, required, optional, span }} fieldId={fieldId}>
      <GlassTextarea
        id={fieldId}
        radius={16}
        aria-invalid={Boolean(error)}
        required={required}
        {...props}
      />
    </FieldFrame>
  );
}
