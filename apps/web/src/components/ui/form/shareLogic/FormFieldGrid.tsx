import { useEffect, useRef, useState, type ReactNode } from "react";

import { readCssPx } from "@/components/ui/shareLogic/css-token";

const MIN_FIELD = 160;

export function FormFieldGrid({
  columns,
  children,
}: {
  columns: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => setWidth(node.getBoundingClientRect().width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const gap = readCssPx("--form-gap", 16);
  const fit =
    width > 0 ? Math.max(1, Math.floor((width + gap) / (MIN_FIELD + gap))) : columns;
  const actual = Math.min(columns, fit);

  return (
    <div
      ref={ref}
      className="grid gap-[var(--form-gap)]"
      style={{ gridTemplateColumns: `repeat(${actual}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  );
}
