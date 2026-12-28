import { useLayoutEffect, useState } from "react";
import { readPageStickyOffset } from "./table-page-sticky";

export function usePageStickyOffset() {
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const update = () => setOffset(readPageStickyOffset());
    update();

    window.addEventListener("resize", update);
    const header = document.querySelector("[data-shell-header]");
    const sticky = header?.closest(".sticky") ?? header;
    const observer = sticky instanceof HTMLElement ? new ResizeObserver(update) : null;
    if (sticky instanceof HTMLElement) observer?.observe(sticky);

    const mutation = new MutationObserver(update);
    mutation.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    return () => {
      window.removeEventListener("resize", update);
      observer?.disconnect();
      mutation.disconnect();
    };
  }, []);

  return offset;
}
