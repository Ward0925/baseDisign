import { GlassButton } from "@/components/ui/button";
import { TimePickerFields } from "./TimePickerFields";
import type { PickerMode, TimeParts } from "@/components/ui/shareLogic/taipei-time";

export function TimeRangeFields({
  mode,
  start,
  end,
  onStartChange,
  onEndChange,
}: {
  mode: PickerMode;
  start: TimeParts;
  end: TimeParts;
  onStartChange: (value: TimeParts) => void;
  onEndChange: (value: TimeParts) => void;
}) {
  return (
    <>
      <TimePickerFields
        label={mode === "range" ? "開始時間" : "時間"}
        value={start}
        onChange={onStartChange}
      />
      {mode === "range" ? (
        <TimePickerFields label="結束時間" value={end} onChange={onEndChange} />
      ) : null}
    </>
  );
}

export function PickerConfirm({ onConfirm }: { onConfirm: () => void }) {
  return (
    <div className="flex justify-end">
      <GlassButton variant="capsule" onClick={onConfirm}>
        確定
      </GlassButton>
    </div>
  );
}