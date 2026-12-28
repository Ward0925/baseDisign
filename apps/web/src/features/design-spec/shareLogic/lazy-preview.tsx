import { lazy, Suspense, type ComponentType, type ReactNode } from "react";

export function lazySpecPreview(
  loader: () => Promise<Record<string, ComponentType>>,
  exportName: string,
): ReactNode {
  const Preview = lazy(async () => {
    const mod = await loader();
    const component = mod[exportName];
    if (!component) {
      throw new Error(`找不到預覽元件 ${exportName}`);
    }
    return { default: component };
  });

  return (
    <Suspense fallback={<p className="text-base leading-6 text-muted-foreground">載入預覽…</p>}>
      <Preview />
    </Suspense>
  );
}
