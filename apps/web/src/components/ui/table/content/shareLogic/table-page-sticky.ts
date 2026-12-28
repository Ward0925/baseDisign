export function readPageStickyOffset(): number {
  if (typeof document === "undefined") return 0;

  const header = document.querySelector("[data-shell-header]");
  if (!(header instanceof HTMLElement)) return 0;

  const sticky = header.closest(".sticky");
  const stickyEl = sticky instanceof HTMLElement ? sticky : header;
  const top = Number.parseFloat(getComputedStyle(stickyEl).top);
  const stuckTop = Number.isFinite(top) ? top : 0;
  return stuckTop + stickyEl.getBoundingClientRect().height;
}
