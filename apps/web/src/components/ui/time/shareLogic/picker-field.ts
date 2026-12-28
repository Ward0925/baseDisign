import { useState } from "react";
import type { FormFieldChrome } from "@/components/ui/shareLogic/FormField";
import { usePickerDraft } from "./usePickerDraft";
import {
  emptyRange,
  formatRangeValue,
  type CalendarEra,
  type DateRangeValue,
  type PickerMode,
} from "@/components/ui/shareLogic/taipei-time";

export type PickerFieldChrome = FormFieldChrome & {
  era?: CalendarEra;
  disabled?: boolean;
  name?: string;
  id?: string;
  placeholder?: string;
  size?: "sm" | "md";
};

export type PickerSingleProps = PickerFieldChrome & {
  mode?: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

export type PickerRangeProps = PickerFieldChrome & {
  mode: "range";
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onValueChange?: (value: DateRangeValue) => void;
};

export function resolvePickerMode(mode?: PickerMode): PickerMode {
  return mode === "range" ? "range" : "single";
}

export function usePickerField(options: {
  mode: PickerMode;
  value?: string | DateRangeValue;
  defaultValue?: string | DateRangeValue;
  fallbackSingle: string;
  fallbackRange: DateRangeValue;
  emptyStart: string;
  emptyEnd: string;
  onValueChange?: ((value: string) => void) | ((value: DateRangeValue) => void);
}) {
  const isRange = options.mode === "range";
  const [internalSingle, setInternalSingle] = useState(
    isRange ? "" : ((options.defaultValue as string | undefined) ?? options.fallbackSingle),
  );
  const [internalRange, setInternalRange] = useState<DateRangeValue>(
    isRange
      ? ((options.defaultValue as DateRangeValue | undefined) ?? options.fallbackRange)
      : emptyRange(),
  );
  const singleValue = isRange ? "" : ((options.value as string | undefined) ?? internalSingle);
  const rangeValue = isRange
    ? ((options.value as DateRangeValue | undefined) ?? internalRange)
    : emptyRange();
  const summary = isRange
    ? formatRangeValue(rangeValue, options.emptyStart, options.emptyEnd)
    : singleValue;

  const commitSingle = (next: string) => {
    if (!isRange && options.value === undefined) setInternalSingle(next);
    if (!isRange) (options.onValueChange as ((value: string) => void) | undefined)?.(next);
  };

  const commitRange = (next: DateRangeValue) => {
    if (isRange && options.value === undefined) setInternalRange(next);
    if (isRange) (options.onValueChange as ((value: DateRangeValue) => void) | undefined)?.(next);
  };

  return { singleValue, rangeValue, summary, commitSingle, commitRange };
}

export function commitTypedPicker(options: {
  text: string;
  summary: string;
  mode: PickerMode;
  parseSingle: (text: string) => string | null;
  parseRange: (text: string) => DateRangeValue | null;
  commitSingle: (value: string) => void;
  commitRange: (value: DateRangeValue) => void;
  revert: () => void;
}) {
  const text = options.text.trim();
  if (text === options.summary) return;
  if (options.mode === "single") {
    if (!text) {
      options.commitSingle("");
      return;
    }
    const parsed = options.parseSingle(text);
    if (parsed) {
      options.commitSingle(parsed);
      return;
    }
    options.revert();
    return;
  }
  if (!text) {
    options.commitRange(emptyRange());
    return;
  }
  const parsed = options.parseRange(text);
  if (parsed) {
    options.commitRange(parsed);
    return;
  }
  options.revert();
}

export function resolveOpenPickerValue(options: {
  text: string;
  mode: PickerMode;
  singleValue: string;
  rangeValue: DateRangeValue;
  parseSingle: (text: string) => string | null;
  parseRange: (text: string) => DateRangeValue | null;
}) {
  const text = options.text.trim();
  if (options.mode === "single") {
    if (!text) return { single: "", range: options.rangeValue };
    return { single: options.parseSingle(text) ?? options.singleValue, range: options.rangeValue };
  }
  if (!text) return { single: options.singleValue, range: emptyRange() };
  return { single: options.singleValue, range: options.parseRange(text) ?? options.rangeValue };
}

export function usePickerSession(options: {
  mode: PickerMode;
  value?: string | DateRangeValue;
  defaultValue?: string | DateRangeValue;
  fallbackSingle: string;
  fallbackRange: DateRangeValue;
  emptyStart: string;
  emptyEnd: string;
  onValueChange?: ((value: string) => void) | ((value: DateRangeValue) => void);
  parseSingle: (text: string) => string | null;
  parseRange: (text: string) => DateRangeValue | null;
}) {
  const field = usePickerField(options);
  const draft = usePickerDraft(field.summary);

  const commitSingle = (next: string) => {
    field.commitSingle(next);
    draft.setDraft(next);
  };

  const commitRange = (next: DateRangeValue) => {
    field.commitRange(next);
    draft.setDraft(formatRangeValue(next, options.emptyStart, options.emptyEnd));
  };

  const commitTyped = () => {
    commitTypedPicker({
      text: draft.text,
      summary: field.summary,
      mode: options.mode,
      parseSingle: options.parseSingle,
      parseRange: options.parseRange,
      commitSingle,
      commitRange,
      revert: draft.endEdit,
    });
  };

  const resolveOpenValue = () =>
    resolveOpenPickerValue({
      text: draft.text,
      mode: options.mode,
      singleValue: field.singleValue,
      rangeValue: field.rangeValue,
      parseSingle: options.parseSingle,
      parseRange: options.parseRange,
    });

  const changeDraft = (text: string) => {
    draft.setDraft(text);
    if (options.mode !== "single") return;
    const trimmed = text.trim();
    if (trimmed === field.summary) return;
    if (!trimmed) {
      field.commitSingle("");
      return;
    }
    const parsed = options.parseSingle(trimmed);
    if (parsed) field.commitSingle(parsed);
  };

  return {
    changeDraft,
    singleValue: field.singleValue,
    rangeValue: field.rangeValue,
    summary: field.summary,
    draft,
    commitSingle,
    commitRange,
    commitTyped,
    resolveOpenValue,
  };
}
