import { GlassInput } from "@/components/ui/form";
import { clampTimePart, formatTime, type TimeParts } from "@/components/ui/shareLogic/taipei-time";

type TimePickerFieldsProps = {
  label: string;
  value: TimeParts;
  onChange: (value: TimeParts) => void;
};

function TimeUnit({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-base leading-6 text-muted-foreground">{label}</span>
      <GlassInput
        className="w-full min-w-0"
        size={2}
        inputMode="numeric"
        value={String(value).padStart(2, "0")}
        aria-label={label}
        onChange={(event) => onChange(clampTimePart(Number(event.target.value), max))}
      />
    </label>
  );
}

export function TimePickerFields({ label, value, onChange }: TimePickerFieldsProps) {
  return (
    <div className="grid w-full gap-2">
      <p className="text-base leading-6 font-semibold">
        {label} {formatTime(value)}
      </p>
      <div className="grid grid-cols-3 gap-2">
        <TimeUnit
          label="時"
          value={value.hour}
          max={23}
          onChange={(hour) => onChange({ ...value, hour })}
        />
        <TimeUnit
          label="分"
          value={value.minute}
          max={59}
          onChange={(minute) => onChange({ ...value, minute })}
        />
        <TimeUnit
          label="秒"
          value={value.second}
          max={59}
          onChange={(second) => onChange({ ...value, second })}
        />
      </div>
    </div>
  );
}
