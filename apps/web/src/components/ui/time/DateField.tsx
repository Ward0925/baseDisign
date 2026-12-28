import { useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { DatePickerPanel } from "./shareLogic/DatePickerPanel";
import { PickerField } from "./shareLogic/PickerField";
import {
  resolvePickerMode,
  usePickerSession,
  type PickerRangeProps,
  type PickerSingleProps,
} from "./shareLogic/picker-field";
import type { RangePart } from "./shareLogic/picker-selection";
import { applyRangeDay } from "./shareLogic/range-select";
import {
  dateOnly,
  defaultDateRange,
  defaultSingleDate,
  formatDate,
  parseDate,
  parseTypedDateRange,
  quickDateRange,
  quickSingleDate,
  taipeiNow,
  type DateParts,
  type QuickSelectId,
} from "@/components/ui/shareLogic/taipei-time";

export type DateFieldProps = PickerSingleProps | PickerRangeProps;

export function DateField(props: DateFieldProps) {
  const {
    label,
    hint,
    error,
    required,
    optional,
    span,
    era = "gregorian",
    disabled,
    name,
    id,
    placeholder,
    size,
  } = props;
  const mode = resolvePickerMode(props.mode);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const rangePartRef = useRef<RangePart | null>(null);
  const [open, setOpen] = useState(false);
  const parseSingle = (text: string) => {
    const parsed = parseDate(text, era);
    return parsed ? formatDate(parsed, era) : null;
  };
  const session = usePickerSession({
    mode,
    value: props.value,
    defaultValue: props.defaultValue,
    fallbackSingle: defaultSingleDate(era),
    fallbackRange: defaultDateRange(era),
    emptyStart: "開始日期",
    emptyEnd: "結束日期",
    onValueChange: props.onValueChange,
    parseSingle,
    parseRange: (text) => parseTypedDateRange(text, era),
  });
  const selected =
    mode === "single"
      ? parseDate(session.singleValue, era)
      : parseDate(session.rangeValue.start, era);
  const rangeEnd = mode === "range" ? parseDate(session.rangeValue.end, era) : null;
  const [view, setView] = useState<DateParts>(selected ?? dateOnly(taipeiNow()));
  const [draftStart, setDraftStart] = useState<DateParts | null>(selected);
  const [draftEnd, setDraftEnd] = useState<DateParts | null>(rangeEnd);

  const openPicker = () => {
    const next = session.resolveOpenValue();
    session.commitTyped();
    const now = dateOnly(taipeiNow());
    const start =
      mode === "single" ? parseDate(next.single, era) : parseDate(next.range.start, era);
    const end = mode === "range" ? parseDate(next.range.end, era) : null;
    setDraftStart(start);
    setDraftEnd(end);
    setView((rangePartRef.current === "end" ? end : start) ?? now);
    setOpen(true);
  };

  const applyQuick = (quickId: QuickSelectId) => {
    if (mode === "single") {
      session.commitSingle(formatDate(quickSingleDate(quickId), era));
      setOpen(false);
      return;
    }
    const range = quickDateRange(quickId);
    session.commitRange({
      start: formatDate(range.start, era),
      end: formatDate(range.end, era),
    });
    setOpen(false);
  };

  const selectDate = (day: DateParts) => {
    setView(day);
    if (mode === "single") {
      session.commitSingle(formatDate(day, era));
      setOpen(false);
      return;
    }
    const next = applyRangeDay(day, draftStart, draftEnd, rangePartRef.current);
    setDraftStart(next.start);
    setDraftEnd(next.end);
    if (!next.complete || !next.end) return;
    session.commitRange({
      start: formatDate(next.start, era),
      end: formatDate(next.end, era),
    });
    if (rangePartRef.current === "start") {
      rangePartRef.current = "end";
      return;
    }
    setOpen(false);
  };

  return (
    <PickerField
      label={label}
      hint={hint}
      error={error}
      required={required}
      optional={optional}
      span={span}
      id={id}
      name={name}
      disabled={disabled}
      open={open}
      value={session.draft.text}
      placeholder={placeholder ?? (mode === "range" ? "YYYY-MM-DD ~ YYYY-MM-DD" : "YYYY-MM-DD")}
      icon={<CalendarDays className="size-4" />}
      range={mode === "range"}
      triggerRef={triggerRef}
      onOpen={() => {
        if (!open) openPicker();
      }}
      size={size}
      onChange={size === "sm" ? session.changeDraft : session.draft.setDraft}
      onCommit={session.commitTyped}
      onRangePart={(part) => {
        rangePartRef.current = part;
      }}
      onClose={() => setOpen(false)}
    >
      <DatePickerPanel
        era={era}
        mode={mode}
        view={view}
        selected={mode === "single" ? parseDate(session.singleValue, era) : draftStart}
        rangeStart={draftStart}
        rangeEnd={draftEnd}
        onViewChange={setView}
        onSelectDate={selectDate}
        onQuickSelect={applyQuick}
      />
    </PickerField>
  );
}
