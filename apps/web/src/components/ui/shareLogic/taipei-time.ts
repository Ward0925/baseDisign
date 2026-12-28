export const TAIPEI_TIME_ZONE = "Asia/Taipei";

export type CalendarEra = "gregorian" | "roc";
export type PickerMode = "single" | "range";

export type DateParts = {
  year: number;
  month: number;
  day: number;
};

export type TimeParts = {
  hour: number;
  minute: number;
  second: number;
};

export type DateTimeParts = DateParts & TimeParts;

export type DateRangeValue = {
  start: string;
  end: string;
};

export const START_OF_DAY: TimeParts = { hour: 0, minute: 0, second: 0 };
export const END_OF_DAY: TimeParts = { hour: 23, minute: 59, second: 59 };

export type QuickSelectId =
  | "two-months-ago"
  | "last-month"
  | "this-month"
  | "last-week"
  | "this-week"
  | "today";

export const WEEKDAY_LABELS = ["一", "二", "三", "四", "五", "六", "日"] as const;

export const MONTH_LABELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export const YEAR_PAGE_SIZE = 12;

export const QUICK_SELECTS: { id: QuickSelectId; label: string }[] = [
  { id: "two-months-ago", label: "前兩個月" },
  { id: "last-month", label: "上月" },
  { id: "this-month", label: "本月" },
  { id: "last-week", label: "上週" },
  { id: "this-week", label: "本週" },
  { id: "today", label: "今天" },
];

const DATE_PATTERN = /^(\d{3,4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2}):(\d{2})$/;
const DATETIME_PATTERN = /^(\d{3,4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;

function pad(value: number, size = 2) {
  return String(value).padStart(size, "0");
}

function taipeiFormat(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TAIPEI_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
}

function partValue(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return Number(parts.find((part) => part.type === type)?.value ?? "0");
}

export function taipeiNow(date = new Date()): DateTimeParts {
  const parts = taipeiFormat(date);
  return {
    year: partValue(parts, "year"),
    month: partValue(parts, "month"),
    day: partValue(parts, "day"),
    hour: partValue(parts, "hour"),
    minute: partValue(parts, "minute"),
    second: partValue(parts, "second"),
  };
}

export function dateOnly(parts: DateTimeParts | DateParts): DateParts {
  return { year: parts.year, month: parts.month, day: parts.day };
}

export function timeOnly(parts: DateTimeParts | TimeParts): TimeParts {
  return { hour: parts.hour, minute: parts.minute, second: parts.second };
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function addDays(parts: DateParts, amount: number): DateParts {
  const utc = Date.UTC(parts.year, parts.month - 1, parts.day + amount, 4, 0, 0);
  const next = new Date(utc);
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth() + 1,
    day: next.getUTCDate(),
  };
}

export function addMonths(parts: DateParts, amount: number): DateParts {
  const monthIndex = parts.month - 1 + amount;
  const year = parts.year + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return {
    year,
    month,
    day: Math.min(parts.day, daysInMonth(year, month)),
  };
}

export function compareDate(left: DateParts, right: DateParts) {
  if (left.year !== right.year) return left.year - right.year;
  if (left.month !== right.month) return left.month - right.month;
  return left.day - right.day;
}

export function sameDate(left: DateParts, right: DateParts) {
  return compareDate(left, right) === 0;
}

export function weekdayMondayIndex(parts: DateParts) {
  const utc = Date.UTC(parts.year, parts.month - 1, parts.day, 4, 0, 0);
  return (new Date(utc).getUTCDay() + 6) % 7;
}

export function startOfWeek(parts: DateParts): DateParts {
  return addDays(parts, -weekdayMondayIndex(parts));
}

export function endOfWeek(parts: DateParts): DateParts {
  return addDays(startOfWeek(parts), 6);
}

export function startOfMonth(parts: DateParts): DateParts {
  return { year: parts.year, month: parts.month, day: 1 };
}

export function endOfMonth(parts: DateParts): DateParts {
  return { year: parts.year, month: parts.month, day: daysInMonth(parts.year, parts.month) };
}

export function toGregorianYear(year: number, era: CalendarEra) {
  return era === "roc" ? year + 1911 : year;
}

export function toDisplayYear(year: number, era: CalendarEra) {
  return era === "roc" ? year - 1911 : year;
}

export function formatDate(parts: DateParts, era: CalendarEra = "gregorian") {
  const year = toDisplayYear(parts.year, era);
  const yearText = era === "roc" ? pad(Math.max(year, 0), 3) : pad(parts.year, 4);
  return `${yearText}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function formatTime(parts: TimeParts) {
  return `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

export function formatDateTime(parts: DateTimeParts, era: CalendarEra = "gregorian") {
  return `${formatDate(parts, era)} ${formatTime(parts)}`;
}

export const RANGE_SEPARATOR = "~";

export function formatRangeValue(value: DateRangeValue, emptyStart: string, emptyEnd: string) {
  if (!value.start && !value.end) return "";
  return `${value.start || emptyStart} ${RANGE_SEPARATOR} ${value.end || emptyEnd}`;
}

export function splitRangeText(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return { start: "", end: "" };
  const ascii = trimmed.indexOf(RANGE_SEPARATOR);
  const fullwidth = trimmed.indexOf("～");
  const index =
    ascii < 0 ? fullwidth : fullwidth < 0 ? ascii : Math.min(ascii, fullwidth);
  if (index < 0) return null;
  const separatorLength = trimmed[index] === "～" ? 1 : RANGE_SEPARATOR.length;
  return {
    start: trimmed.slice(0, index).trim(),
    end: trimmed.slice(index + separatorLength).trim(),
  };
}

export function rangeSegmentBounds(value: string) {
  const ascii = value.indexOf(RANGE_SEPARATOR);
  const fullwidth = value.indexOf("～");
  const index =
    ascii < 0 ? fullwidth : fullwidth < 0 ? ascii : Math.min(ascii, fullwidth);
  if (index < 0) return null;
  const separatorLength = value[index] === "～" ? 1 : RANGE_SEPARATOR.length;
  let startTo = index;
  while (startTo > 0 && value[startTo - 1] === " ") startTo -= 1;
  let endFrom = index + separatorLength;
  while (endFrom < value.length && value[endFrom] === " ") endFrom += 1;
  return {
    startFrom: 0,
    startTo,
    endFrom,
    endTo: value.length,
  };
}

export function parseTypedDateRange(value: string, era: CalendarEra = "gregorian"): DateRangeValue | null {
  const parts = splitRangeText(value);
  if (!parts) return null;
  if (!parts.start && !parts.end) return emptyRange();
  const start = parseDate(parts.start, era);
  const end = parseDate(parts.end, era);
  if (!start || !end) return null;
  const ordered = compareDate(start, end) <= 0 ? { start, end } : { start: end, end: start };
  return {
    start: formatDate(ordered.start, era),
    end: formatDate(ordered.end, era),
  };
}

export function parseTypedTimeRange(value: string): DateRangeValue | null {
  const parts = splitRangeText(value);
  if (!parts) return null;
  if (!parts.start && !parts.end) return emptyRange();
  const start = parseTime(parts.start);
  const end = parseTime(parts.end);
  if (!start || !end) return null;
  const ordered = formatTime(start) <= formatTime(end) ? { start, end } : { start: end, end: start };
  return { start: formatTime(ordered.start), end: formatTime(ordered.end) };
}

export function parseTypedDateTimeRange(
  value: string,
  era: CalendarEra = "gregorian",
): DateRangeValue | null {
  const parts = splitRangeText(value);
  if (!parts) return null;
  if (!parts.start && !parts.end) return emptyRange();
  const start = parseDateTime(parts.start, era);
  const end = parseDateTime(parts.end, era);
  if (!start || !end) return null;
  const ordered =
    compareDate(start, end) < 0 || (compareDate(start, end) === 0 && formatTime(start) <= formatTime(end))
      ? { start, end }
      : { start: end, end: start };
  return {
    start: formatDateTime(ordered.start, era),
    end: formatDateTime(ordered.end, era),
  };
}

export function parseDate(value: string, era: CalendarEra = "gregorian"): DateParts | null {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) return null;
  const year = toGregorianYear(Number(match[1]), era);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function parseTime(value: string): TimeParts | null {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
}

export function parseDateTime(value: string, era: CalendarEra = "gregorian"): DateTimeParts | null {
  const match = DATETIME_PATTERN.exec(value.trim());
  if (!match) return null;
  const date = parseDate(`${match[1]}-${match[2]}-${match[3]}`, era);
  const time = parseTime(`${match[4]}:${match[5]}:${match[6]}`);
  if (!date || !time) return null;
  return { ...date, ...time };
}

export function formatYearTitle(parts: DateParts, era: CalendarEra) {
  const year = toDisplayYear(parts.year, era);
  if (era === "roc") {
    return `民國${year}年`;
  }
  return `${year}年`;
}

export function formatMonthLabel(month: number) {
  return `${month}月`;
}

export function formatMonthTitle(parts: DateParts, era: CalendarEra) {
  return `${formatYearTitle(parts, era)}${formatMonthLabel(parts.month)}`;
}

export function yearPageStart(year: number) {
  return Math.floor(year / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE;
}

export function formatYearPageTitle(startYear: number, era: CalendarEra) {
  const start = toDisplayYear(startYear, era);
  const end = toDisplayYear(startYear + YEAR_PAGE_SIZE - 1, era);
  if (era === "roc") {
    return `民國${start}年–${end}年`;
  }
  return `${start}年–${end}年`;
}

export function monthGrid(parts: DateParts): DateParts[] {
  const first = startOfMonth(parts);
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function quickDateRange(id: QuickSelectId, now = taipeiNow()): { start: DateParts; end: DateParts } {
  const today = dateOnly(now);
  if (id === "today") return { start: today, end: today };
  if (id === "this-week") return { start: startOfWeek(today), end: endOfWeek(today) };
  if (id === "last-week") {
    const last = addDays(startOfWeek(today), -7);
    return { start: last, end: addDays(last, 6) };
  }
  if (id === "this-month") return { start: startOfMonth(today), end: endOfMonth(today) };
  if (id === "last-month") {
    const month = addMonths(startOfMonth(today), -1);
    return { start: startOfMonth(month), end: endOfMonth(month) };
  }
  const month = addMonths(startOfMonth(today), -2);
  return { start: startOfMonth(month), end: endOfMonth(month) };
}

export function quickSingleDate(id: QuickSelectId, now = taipeiNow()): DateParts {
  const today = dateOnly(now);
  if (id === "today" || id === "this-week" || id === "this-month") return today;
  if (id === "last-week") return addDays(today, -7);
  if (id === "last-month") return addMonths(today, -1);
  return addMonths(today, -2);
}

export function normalizeRange(start: DateParts, end: DateParts) {
  return compareDate(start, end) <= 0 ? { start, end } : { start: end, end: start };
}

export function isInRange(parts: DateParts, start: DateParts | null, end: DateParts | null) {
  if (!start || !end) return false;
  const range = normalizeRange(start, end);
  return compareDate(parts, range.start) >= 0 && compareDate(parts, range.end) <= 0;
}

export function clampTimePart(value: number, max: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value)));
}

export function emptyRange(): DateRangeValue {
  return { start: "", end: "" };
}

export function defaultSingleDate(era: CalendarEra = "gregorian", now = taipeiNow()) {
  return formatDate(dateOnly(now), era);
}

export function defaultDateRange(era: CalendarEra = "gregorian", now = taipeiNow()): DateRangeValue {
  const range = quickDateRange("this-month", now);
  return {
    start: formatDate(range.start, era),
    end: formatDate(range.end, era),
  };
}

export function defaultSingleTime(now = taipeiNow()) {
  return formatTime(timeOnly(now));
}

export function defaultTimeRange(): DateRangeValue {
  return { start: formatTime(START_OF_DAY), end: formatTime(END_OF_DAY) };
}

export function defaultSingleDateTime(era: CalendarEra = "gregorian", now = taipeiNow()) {
  return formatDateTime(now, era);
}

export function defaultDateTimeRange(
  era: CalendarEra = "gregorian",
  now = taipeiNow(),
): DateRangeValue {
  const range = quickDateRange("this-month", now);
  return {
    start: formatDateTime({ ...range.start, ...START_OF_DAY }, era),
    end: formatDateTime({ ...range.end, ...END_OF_DAY }, era),
  };
}

export function convertDateEra(value: string, from: CalendarEra, to: CalendarEra) {
  const parts = parseDate(value, from);
  return parts ? formatDate(parts, to) : value;
}

export function convertDateTimeEra(value: string, from: CalendarEra, to: CalendarEra) {
  const parts = parseDateTime(value, from);
  return parts ? formatDateTime(parts, to) : value;
}

export function convertRangeEra(
  value: DateRangeValue,
  convert: (next: string) => string,
): DateRangeValue {
  return {
    start: value.start ? convert(value.start) : "",
    end: value.end ? convert(value.end) : "",
  };
}
