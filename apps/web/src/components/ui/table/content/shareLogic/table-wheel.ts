export function applyGlassTableWheel(
  viewport: HTMLElement,
  event: Pick<WheelEvent, "deltaX" | "deltaY" | "shiftKey">,
  showYAxis: boolean,
) {
  const canScrollX = viewport.scrollWidth - viewport.clientWidth > 1;
  const canScrollY = showYAxis && viewport.scrollHeight - viewport.clientHeight > 1;

  let deltaX = event.deltaX;
  let deltaY = event.deltaY;
  if (event.shiftKey && canScrollX) {
    deltaX += deltaY;
    deltaY = 0;
  } else if (!canScrollY && canScrollX && deltaX === 0) {
    deltaX = deltaY;
    deltaY = 0;
  }

  if (canScrollX) viewport.scrollLeft += deltaX;
  if (canScrollY) viewport.scrollTop += deltaY;
}
