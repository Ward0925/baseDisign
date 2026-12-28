import { useId, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassTooltip } from "@/components/ui/tooltip";
import { GlassInput } from "./glass-input";
import { FieldFrame, formFieldId } from "@/components/ui/shareLogic/FormField";
import type { FormFieldSpan } from "@/components/ui/shareLogic/form-columns";

type SearchFieldProps = {
  label?: string;
  hint?: string;
  error?: string;
  name?: string;
  id?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  submit?: boolean;
  submitLabel?: string;
  span?: FormFieldSpan;
  size?: "sm" | "md";
  "aria-label"?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (value: string) => void;
};

export function SearchField({
  label,
  hint,
  error,
  name,
  id,
  value,
  defaultValue = "",
  placeholder = "搜尋",
  disabled,
  submit = true,
  submitLabel = "查詢",
  span = "full",
  size = "md",
  "aria-label": ariaLabel,
  onValueChange,
  onSearch,
}: SearchFieldProps) {
  const generatedId = useId();
  const fieldId = formFieldId(id, name, label ?? generatedId);
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  const setValue = (next: string) => {
    if (value === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
    if (!submit) {
      onSearch?.(next);
    }
  };

  const runSearch = () => {
    onSearch?.(current);
  };

  const clearValue = () => {
    setValue("");
    if (submit) {
      onSearch?.("");
    }
    document.getElementById(fieldId)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runSearch();
    }
  };

  const control = (
    <div className="flex flex-wrap items-center gap-2">
      <GlassInput
        id={fieldId}
        name={name}
        size={size}
        icon={<Search className="size-4" />}
        trailing={
          current ? (
            <GlassTooltip content="清除">
            <button
              type="button"
              aria-label="清除"
              className="flex size-4 items-center justify-center text-muted-foreground outline-none hover:text-foreground"
              disabled={disabled}
              onClick={clearValue}
            >
              <X className="size-4" />
            </button>
            </GlassTooltip>
          ) : null
        }
        placeholder={placeholder}
        value={current}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        aria-invalid={Boolean(error)}
        className="min-w-0 flex-1"
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
      />
      {submit ? (
        <GlassButton variant="capsule" tone="query" disabled={disabled} onClick={runSearch}>
          {submitLabel}
        </GlassButton>
      ) : null}
    </div>
  );

  if (!label) {
    return control;
  }

  return (
    <FieldFrame chrome={{ label, hint, error, span }} fieldId={fieldId}>
      {control}
    </FieldFrame>
  );
}
