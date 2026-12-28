import { useLayoutEffect, useState, type RefObject } from "react";
import {
  findPageScrollParent,
  findScrollParents,
  readTableHeaderPin,
  type TableHeaderPinBox,
} from "./table-header-pin";

const IDLE_PIN: TableHeaderPinBox = {
  pinned: false,
  left: 0,
  width: 0,
  scrollLeft: 0,
  stickyTop: 0,
};

export function usePinnedTableHeader({
  blockRef,
  viewportRef,
  headerRef,
  stickyOffset,
}: {
  blockRef: RefObject<HTMLElement | null>;
  viewportRef: RefObject<HTMLElement | null>;
  headerRef: RefObject<HTMLElement | null>;
  stickyOffset: number;
}) {
  const [pin, setPin] = useState<TableHeaderPinBox>(IDLE_PIN);

  useLayoutEffect(() => {
    const update = () => {
      const block = blockRef.current;
      const viewport = viewportRef.current;
      if (!block || !viewport) {
        setPin(IDLE_PIN);
        return;
      }

      const rect = viewport.getBoundingClientRect();
      const headerHeight = headerRef.current?.getBoundingClientRect().height || 40;
      const scrollParent = findPageScrollParent(block);
      const scrollParentTop =
        scrollParent instanceof HTMLElement ? scrollParent.getBoundingClientRect().top : 0;
      setPin(
        readTableHeaderPin({
          tableTop: rect.top,
          tableBottom: block.getBoundingClientRect().bottom,
          tableLeft: rect.left,
          tableWidth: rect.width,
          stickyOffset,
          headerHeight,
          scrollLeft: viewport.scrollLeft,
          scrollParentTop,
        }),
      );
    };

    update();
    const parents = findScrollParents(blockRef.current);
    parents.forEach((parent) => {
      parent.addEventListener("scroll", update, { passive: true });
    });
    window.addEventListener("resize", update);
    const viewport = viewportRef.current;
    viewport?.addEventListener("scroll", update, { passive: true });

    const observer = new ResizeObserver(update);
    if (blockRef.current) observer.observe(blockRef.current);
    if (viewport) observer.observe(viewport);

    return () => {
      parents.forEach((parent) => {
        parent.removeEventListener("scroll", update);
      });
      window.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [blockRef, headerRef, stickyOffset, viewportRef]);

  return pin;
}
