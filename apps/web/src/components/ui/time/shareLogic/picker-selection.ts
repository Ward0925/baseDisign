import { rangeSegmentBounds } from "@/components/ui/shareLogic/taipei-time";

export type RangePart = "start" | "end";

export function measureInputText(input: HTMLInputElement, text: string) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return 0;
  const style = getComputedStyle(input);
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return context.measureText(text).width;
}

function clickOffsetX(input: HTMLInputElement, clientX: number) {
  const rect = input.getBoundingClientRect();
  const style = getComputedStyle(input);
  return clientX - rect.left - Number.parseFloat(style.paddingLeft || "0") + input.scrollLeft;
}

export function rangePartFromClick(input: HTMLInputElement, clientX: number): RangePart | null {
  const bounds = rangeSegmentBounds(input.value);
  if (!bounds) return null;
  const x = clickOffsetX(input, clientX);
  const textWidth = measureInputText(input, input.value);
  if (x < 0 || x > textWidth) return null;
  if (x <= measureInputText(input, input.value.slice(0, bounds.startTo))) return "start";
  if (x >= measureInputText(input, input.value.slice(0, bounds.endFrom))) return "end";
  return null;
}

export function placeCaretAtEnd(input: HTMLInputElement) {
  const end = input.value.length;
  input.setSelectionRange(end, end);
}

export function applyRangeSelection(input: HTMLInputElement, part: RangePart | null) {
  const bounds = rangeSegmentBounds(input.value);
  if (part === "start" && bounds) {
    input.setSelectionRange(bounds.startFrom, bounds.startTo);
    return;
  }
  if (part === "end" && bounds) {
    input.setSelectionRange(bounds.endFrom, bounds.endTo);
    return;
  }
  placeCaretAtEnd(input);
}

export function applyClickSelection(
  input: HTMLInputElement,
  clientX: number,
  range: boolean,
): RangePart | null {
  if (!range) {
    placeCaretAtEnd(input);
    return null;
  }
  const part = rangePartFromClick(input, clientX);
  applyRangeSelection(input, part);
  return part;
}