import type { RangePart } from "./picker-selection";
import { normalizeRange, type DateParts } from "@/components/ui/shareLogic/taipei-time";

export function applyRangeDay(
  day: DateParts,
  draftStart: DateParts | null,
  draftEnd: DateParts | null,
  rangePart: RangePart | null,
) {
  if (rangePart === "start") {
    const ordered = normalizeRange(day, draftEnd ?? day);
    return { start: ordered.start, end: ordered.end, complete: true, nextPart: "end" as const };
  }
  if (rangePart === "end") {
    const ordered = normalizeRange(draftStart ?? day, day);
    return { start: ordered.start, end: ordered.end, complete: true, nextPart: "end" as const };
  }
  if (!draftStart || draftEnd) {
    return { start: day, end: null, complete: false, nextPart: null };
  }
  const ordered = normalizeRange(draftStart, day);
  return { start: ordered.start, end: ordered.end, complete: true, nextPart: null };
}