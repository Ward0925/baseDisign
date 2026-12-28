import { useEffect, useState } from "react";
import { DateField, DateTimeField, GlassButton, TimeField } from "@/components/ui";
import {
  convertDateEra,
  convertDateTimeEra,
  convertRangeEra,
  defaultDateRange,
  defaultDateTimeRange,
  defaultSingleDate,
  defaultSingleDateTime,
  defaultSingleTime,
  defaultTimeRange,
  formatDate,
  formatDateTime,
  formatTime,
  taipeiNow,
  type CalendarEra,
  type DateRangeValue,
} from "@/components/ui/shareLogic/taipei-time";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function TimePreview() {
  const [now, setNow] = useState(taipeiNow);
  const [era, setEra] = useState<CalendarEra>("gregorian");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(taipeiNow()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [date, setDate] = useState(() => defaultSingleDate());
  const [dateRange, setDateRange] = useState<DateRangeValue>(() => defaultDateRange());
  const [time, setTime] = useState(() => defaultSingleTime());
  const [timeRange, setTimeRange] = useState<DateRangeValue>(() => defaultTimeRange());
  const [dateTime, setDateTime] = useState(() => defaultSingleDateTime());
  const [dateTimeRange, setDateTimeRange] = useState<DateRangeValue>(() => defaultDateTimeRange());

  const changeEra = (next: CalendarEra) => {
    if (next === era) return;
    setDate((value) => convertDateEra(value, era, next));
    setDateRange((value) => convertRangeEra(value, (item) => convertDateEra(item, era, next)));
    setDateTime((value) => convertDateTimeEra(value, era, next));
    setDateTimeRange((value) => convertRangeEra(value, (item) => convertDateTimeEra(item, era, next)));
    setEra(next);
  };

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard
        title="台北現在時間"
        description="日期與時間一律以台北時間為準。日期 YYYY-MM-DD，時間 HH:mm:ss，日期時間 YYYY-MM-DD HH:mm:ss。"
      >
        <p className="text-base leading-6">日期 {formatDate(now, era)}</p>
        <p className="text-base leading-6">時間 {formatTime(now)}</p>
        <p className="text-base leading-6">日期時間 {formatDateTime(now, era)}</p>
      </SpecPreviewCard>

      <SpecPreviewCard title="西元 / 民國" description="可切換西元或民國，也可選單值或區間。">
        <div className="flex flex-wrap gap-2">
          <GlassButton
            variant="capsule"
            selected={era === "gregorian"}
            onClick={() => changeEra("gregorian")}
          >
            西元
          </GlassButton>
          <GlassButton
            variant="capsule"
            selected={era === "roc"}
            onClick={() => changeEra("roc")}
          >
            民國
          </GlassButton>
        </div>
      </SpecPreviewCard>

      <SpecPreviewCard title="日期">
        <DateField
          label="單日期"
          name="spec-date"
          era={era}
          value={date}
          hint="格式 YYYY-MM-DD。預設當天。點擊欄位打開選擇器，游標在最後，也可直接鍵入。"
          onValueChange={setDate}
        />
        <DateField
          label="區間日期"
          name="spec-date-range"
          mode="range"
          era={era}
          value={dateRange}
          hint="格式 YYYY-MM-DD ~ YYYY-MM-DD。預設當月。點擊開始日期選取開始，點擊結束日期選取結束，點擊輸入框其餘位置時游標在最後。"
          onValueChange={setDateRange}
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="時間">
        <TimeField
          label="單時間"
          name="spec-time"
          value={time}
          hint="格式 HH:mm:ss。預設當下時間。點擊欄位打開選擇器，游標在最後，也可直接鍵入。"
          onValueChange={setTime}
        />
        <TimeField
          label="區間時間"
          name="spec-time-range"
          mode="range"
          value={timeRange}
          hint="格式 HH:mm:ss ~ HH:mm:ss。預設當天 00:00:00 ~ 23:59:59。點擊開始時間選取開始，點擊結束時間選取結束，點擊輸入框其餘位置時游標在最後。"
          onValueChange={setTimeRange}
        />
      </SpecPreviewCard>

      <SpecPreviewCard title="日期時間">
        <DateTimeField
          label="單日期時間"
          name="spec-datetime"
          era={era}
          value={dateTime}
          hint="格式 YYYY-MM-DD HH:mm:ss。預設當天當下時間。點擊欄位打開選擇器，游標在最後，也可直接鍵入。"
          onValueChange={setDateTime}
        />
        <DateTimeField
          label="區間日期時間"
          name="spec-datetime-range"
          mode="range"
          era={era}
          value={dateTimeRange}
          hint="格式 YYYY-MM-DD HH:mm:ss ~ YYYY-MM-DD HH:mm:ss。預設當月。點擊開始日期時間選取開始，點擊結束日期時間選取結束，點擊輸入框其餘位置時游標在最後。"
          onValueChange={setDateTimeRange}
        />
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
