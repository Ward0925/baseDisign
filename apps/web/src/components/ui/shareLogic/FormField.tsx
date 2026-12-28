import type { ReactNode } from "react";
import { Label } from "@/components/ui/form/label";
import type { FormFieldSpan } from "@/components/ui/shareLogic/form-columns";

export type FormFieldChrome = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  span?: FormFieldSpan;
};

export type FormFieldProps = FormFieldChrome & {
  htmlFor: string;
  children: ReactNode;
};

export function formFieldId(id: string | undefined, name: string | undefined, label: string) {
  return id ?? name ?? label;
}

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  optional = false,
  span,
  children,
}: FormFieldProps) {
  return (
    <div className="grid gap-2" style={span === "full" ? { gridColumn: "1 / -1" } : undefined}>
      <Label htmlFor={htmlFor}>
        <span>{label}</span>
        {required ? <span className="text-error">必填</span> : null}
        {!required && optional ? <span className="text-muted-foreground">選填</span> : null}
      </Label>
      {children}
      {error ? <p className="text-base leading-6 text-error">{error}</p> : null}
      {!error && hint ? <p className="text-base leading-6 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function FieldFrame({
  chrome,
  fieldId,
  children,
}: {
  chrome: FormFieldChrome;
  fieldId: string;
  children: ReactNode;
}) {
  return (
    <FormField htmlFor={fieldId} {...chrome}>
      {children}
    </FormField>
  );
}
