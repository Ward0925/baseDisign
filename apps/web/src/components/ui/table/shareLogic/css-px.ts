import { useEffect, useState } from "react";

export function readCssPx(key: string, fallback: number) {
  if (typeof document === "undefined") return fallback;
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(key),
  );
  return Number.isFinite(value) ? value : fallback;
}

export function useCssPx(key: string, fallback: number) {
  const [value, setValue] = useState(() => readCssPx(key, fallback));

  useEffect(() => {
    const update = () => setValue(readCssPx(key, fallback));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    return () => observer.disconnect();
  }, [fallback, key]);

  return value;
}
