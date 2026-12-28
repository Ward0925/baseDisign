import {
  formatDate,
  formatDateTime,
  formatTime,
  parseDate,
  parseDateTime,
  parseTime,
  type CalendarEra,
  type DateParts,
  type TimeParts,
} from "@/components/ui/shareLogic/taipei-time";

import type { GlassTableTimeEditType } from "../../shareLogic";

type StoredDate = {
  date: DateParts;
  time: TimeParts | null;
  era: CalendarEra;
  separator: string;
  joiner: string;
  seconds: boolean;
};

const DATE_SOURCE =
  /^(\d{1,4})([-/])(\d{1,2})\2(\d{1,2})(?:([ T])(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;
const TIME_SOURCE = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

function pad(value: string) {
  return value.padStart(2, "0");
}

function readTime(hour: string, minute: string, second = "00"): TimeParts | null {
  return parseTime(`${pad(hour)}:${minute}:${second}`);
}

function readDate(value: string): StoredDate | null {
  const match = DATE_SOURCE.exec(value.trim());
  if (!match) return null;
  const [, year, separator, month, day, joiner, hour, minute, second] = match;
  const era: CalendarEra = year.length <= 3 ? "roc" : "gregorian";
  const date = parseDate(`${year.padStart(era === "roc" ? 3 : 4, "0")}-${pad(month)}-${pad(day)}`, era);
  if (!date) return null;
  const time = hour === undefined ? null : readTime(hour, minute, second);
  if (hour !== undefined && !time) return null;
  return { date, time, era, separator, joiner: joiner ?? " ", seconds: second !== undefined };
}

function readClock(value: string): { time: TimeParts; seconds: boolean } | null {
  const match = TIME_SOURCE.exec(value.trim());
  if (!match) return null;
  const time = readTime(match[1], match[2], match[3]);
  return time ? { time, seconds: match[3] !== undefined } : null;
}

const MIDNIGHT: TimeParts = { hour: 0, minute: 0, second: 0 };

export function toGlassTablePickerValue(
  type: GlassTableTimeEditType,
  value: string,
  era: CalendarEra,
): string {
  if (type === "time") {
    const clock = readClock(value);
    return clock ? formatTime(clock.time) : value;
  }
  const stored = readDate(value);
  if (!stored) return value;
  return type === "date"
    ? formatDate(stored.date, era)
    : formatDateTime({ ...stored.date, ...(stored.time ?? MIDNIGHT) }, era);
}

export function fromGlassTablePickerValue(
  type: GlassTableTimeEditType,
  value: string,
  era: CalendarEra,
  original: string,
): string {
  if (!value) return value;
  if (type === "time") {
    const time = parseTime(value);
    if (!time) return value;
    const clock = readClock(original);
    const next = formatTime(time);
    return clock && !clock.seconds && time.second === 0 ? next.slice(0, 5) : next;
  }

  const stored = readDate(original);
  const targetEra = stored?.era ?? "gregorian";
  const separator = stored?.separator ?? "-";
  const date = type === "date" ? parseDate(value, era) : parseDateTime(value, era);
  if (!date) return value;
  const dateText = formatDate(date, targetEra).replace(/-/g, separator);
  if (type === "date") return dateText;

  const parts = date as DateParts & TimeParts;
  const timeText = formatTime(parts);
  const keepShort = stored?.time && !stored.seconds && parts.second === 0;
  return `${dateText}${stored?.time ? stored.joiner : " "}${keepShort ? timeText.slice(0, 5) : timeText}`;
}
