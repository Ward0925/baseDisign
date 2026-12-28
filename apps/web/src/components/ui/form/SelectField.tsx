import { GlassSelect, type GlassSelectProps } from "./glass-select";
import { FieldFrame, formFieldId, type FormFieldChrome } from "@/components/ui/shareLogic/FormField";

type SelectFieldProps = GlassSelectProps &
  FormFieldChrome & {
    name?: string;
  };

export function SelectField({
  label,
  hint,
  error,
  required,
  optional,
  span,
  id,
  name,
  ...props
}: SelectFieldProps) {
  const fieldId = formFieldId(id, name, label);

  return (
    <FieldFrame chrome={{ label, hint, error, required, optional, span }} fieldId={fieldId}>
      <GlassSelect id={fieldId} aria-label={label} invalid={Boolean(error)} {...props} />
    </FieldFrame>
  );
}
