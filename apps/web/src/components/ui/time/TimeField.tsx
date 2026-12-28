import { useRef, useState } from "react";
import { Clock3 } from "lucide-react";
import { PickerConfirm, TimeRangeFields } from "./shareLogic/PickerConfirm";
import { PickerField } from "./shareLogic/PickerField";
import {
  resolvePickerMode,
  usePickerSession,
  type PickerRangeProps,
  type PickerSingleProps,
} from "./shareLogic/picker-field";
import {
  END_OF_DAY,
  defaultSingleTime,
  defaultTimeRange,
  formatTime,
  parseTime,
  parseTypedTimeRange,
  taipeiNow,
  timeOnly,
  type TimeParts,
} from "@/components/ui/shareLogic/taipei-time";

export type TimeFieldProps =
  | Omit<PickerSingleProps, "era">
  | Omit<PickerRangeProps, "era">;

export function TimeField(props: TimeFieldProps) {
  const { label, hint, error, required, optional, span, disabled, name, id, placeholder, size } = props;
  const mode = resolvePickerMode(props.mode);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const parseSingle = (text: string) => {
    const parsed = parseTime(text);
    return parsed ? formatTime(parsed) : null;
  };
  const session = usePickerSession({
    mode,
    value: props.value,
    defaultValue: props.defaultValue,
    fallbackSingle: defaultSingleTime(),
    fallbackRange: defaultTimeRange(),
    emptyStart: "開始時間",
    emptyEnd: "結束時間",
    onValueChange: props.onValueChange,
    parseSingle,
    parseRange: parseTypedTimeRange,
  });
  const [startTime, setStartTime] = useState<TimeParts>(timeOnly(taipeiNow()));
  const [endTime, setEndTime] = useState<TimeParts>(END_OF_DAY);

  const openPicker = () => {
    const next = session.resolveOpenValue();
    session.commitTyped();
    setStartTime(
      parseTime(mode === "single" ? next.single : next.range.start) ?? timeOnly(taipeiNow()),
    );
    setEndTime(parseTime(next.range.end) ?? END_OF_DAY);
    setOpen(true);
  };

  const confirm = () => {
    if (mode === "single") session.commitSingle(formatTime(startTime));
    else session.commitRange({ start: formatTime(startTime), end: formatTime(endTime) });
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
      placeholder={placeholder ?? (mode === "range" ? "HH:mm:ss ~ HH:mm:ss" : "HH:mm:ss")}
      icon={<Clock3 className="size-4" />}
      range={mode === "range"}
      triggerRef={triggerRef}
      onOpen={() => {
        if (!open) openPicker();
      }}
      size={size}
      onChange={size === "sm" ? session.changeDraft : session.draft.setDraft}
      onCommit={session.commitTyped}
      onClose={() => setOpen(false)}
    >
      <div className="grid w-[var(--time-panel-width)] gap-[var(--time-gap)]">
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
