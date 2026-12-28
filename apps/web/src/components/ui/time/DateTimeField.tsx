import { useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import { DatePickerPanel } from "./shareLogic/DatePickerPanel";
import { PickerConfirm, TimeRangeFields } from "./shareLogic/PickerConfirm";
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
  END_OF_DAY,
  START_OF_DAY,
  dateOnly,
  defaultDateTimeRange,
  defaultSingleDateTime,
  formatDateTime,
  parseDateTime,
  parseTypedDateTimeRange,
  quickDateRange,
  quickSingleDate,
  taipeiNow,
  timeOnly,
  type DateParts,
  type DateTimeParts,
  type QuickSelectId,
  type TimeParts,
} from "@/components/ui/shareLogic/taipei-time";

export type DateTimeFieldProps = PickerSingleProps | PickerRangeProps;

function withTime(date: DateParts, time: TimeParts): DateTimeParts {
  return { ...date, ...time };
}

export function DateTimeField(props: DateTimeFieldProps) {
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
    const parsed = parseDateTime(text, era);
    return parsed ? formatDateTime(parsed, era) : null;
  };
  const session = usePickerSession({
    mode,
    value: props.value,
    defaultValue: props.defaultValue,
    fallbackSingle: defaultSingleDateTime(era),
    fallbackRange: defaultDateTimeRange(era),
    emptyStart: "開始時間",
    emptyEnd: "結束時間",
    onValueChange: props.onValueChange,
    parseSingle,
    parseRange: (text) => parseTypedDateTimeRange(text, era),
  });
  const [view, setView] = useState<DateParts>(dateOnly(taipeiNow()));
  const [draftStart, setDraftStart] = useState<DateParts | null>(null);
  const [draftEnd, setDraftEnd] = useState<DateParts | null>(null);
  const [startTime, setStartTime] = useState<TimeParts>(timeOnly(taipeiNow()));
  const [endTime, setEndTime] = useState<TimeParts>(END_OF_DAY);

  const openPicker = () => {
    const next = session.resolveOpenValue();
    session.commitTyped();
    const now = taipeiNow();
    const start = parseDateTime(mode === "single" ? next.single : next.range.start, era);
    const end = parseDateTime(next.range.end, era);
    const month = quickDateRange("this-month", now);
    setDraftStart(start ? dateOnly(start) : mode === "single" ? dateOnly(now) : month.start);
    setDraftEnd(end ? dateOnly(end) : mode === "range" ? month.end : null);
    setStartTime(start ? timeOnly(start) : mode === "range" ? START_OF_DAY : timeOnly(now));
    setEndTime(end ? timeOnly(end) : END_OF_DAY);
    setView(
      rangePartRef.current === "end" && end
        ? dateOnly(end)
        : start
          ? dateOnly(start)
          : dateOnly(now),
    );
    setOpen(true);
  };

  const applyQuick = (quickId: QuickSelectId) => {
    if (mode === "single") {
      const next = quickSingleDate(quickId);
      setDraftStart(next);
      setView(next);
      return;
    }
    const range = quickDateRange(quickId);
    setDraftStart(range.start);
    setDraftEnd(range.end);
    setView(range.start);
    setStartTime(START_OF_DAY);
    setEndTime(END_OF_DAY);
  };

  const selectDate = (day: DateParts) => {
    setView(day);
    if (mode === "single") {
      setDraftStart(day);
      return;
    }
    const next = applyRangeDay(day, draftStart, draftEnd, rangePartRef.current);
    setDraftStart(next.start);
    setDraftEnd(next.end);
    if (rangePartRef.current === "start") rangePartRef.current = "end";
  };

  const confirm = () => {
    if (mode === "single") {
      if (!draftStart) return;
      session.commitSingle(formatDateTime(withTime(draftStart, startTime), era));
      setOpen(false);
      return;
    }
    if (!draftStart || !draftEnd) return;
    session.commitRange({
      start: formatDateTime(withTime(draftStart, startTime), era),
      end: formatDateTime(withTime(draftEnd, endTime), era),
    });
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
      placeholder={
        placeholder ??
        (mode === "range" ? "YYYY-MM-DD HH:mm:ss ~ YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD HH:mm:ss")
      }
      icon={<CalendarClock className="size-4" />}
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
      <div className="grid w-max gap-4">
        <DatePickerPanel
          era={era}
          mode={mode}
          view={view}
          selected={draftStart}
          rangeStart={draftStart}
          rangeEnd={draftEnd}
          onViewChange={setView}
          onSelectDate={selectDate}
          onQuickSelect={applyQuick}
        />
        <TimeRangeFields
          mode={mode}
          start={startTime}
          end={endTime}
          onStartChange={setStartTime}
          onEndChange={setEndTime}
        />
        <PickerConfirm onConfirm={confirm} />
      </div>
    </PickerField>
  );
}
