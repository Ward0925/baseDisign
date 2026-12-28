import { useEffect, useState } from "react";

export type FormColumns = number;
export type FormFieldSpan = "full";

export function snapFormColumns(value: number): FormColumns {
  if (!Number.isFinite(value)) return 2;
  return Math.max(1, Math.round(value));
}

export function readFormColumns(): FormColumns {
  if (typeof document === "undefined") return 2;
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--form-columns"),
  );
  if (Number.isNaN(value)) return 2;
  return snapFormColumns(value);
}

export function useFormColumns(): FormColumns {
  const [columns, setColumns] = useState<FormColumns>(2);

  useEffect(() => {
    const update = () => setColumns(readFormColumns());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    return () => observer.disconnect();
  }, []);

  return columns;
}
