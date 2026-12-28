import { readEditorValue } from "@/features/theme/shareLogic/tokens";
import { useTokens } from "@/features/theme/TokenProvider";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const SIZES = [8, 16, 24, 32, 48] as const;

export function SpacingPreview() {
  useTokens();
  const min = readEditorValue("--space-min");
  const space = readEditorValue("--space");
  const cardPy = readEditorValue("--space-card-py");
  const cardPx = readEditorValue("--space-card-px");

  return (
    <SpecPreviewLayout>
      <SpecPreviewCard
        title="間距"
        description={`最小間距 ${min}、一般間距 ${space}、區塊上下內距 ${cardPy}、區塊左右內距 ${cardPx}。`}
        wide
      >
        <div className="flex flex-wrap items-end gap-4">
          {SIZES.map((size) => (
            <div key={size} className="grid gap-2">
              <div className="rounded-2xl bg-primary" style={{ width: size, height: size }} />
              <p className="text-base leading-6 text-muted-foreground">{size}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-2 rounded-3xl border border-border p-2">
          <div className="h-8 rounded-2xl bg-primary/24" />
          <div className="h-8 rounded-2xl bg-primary/24" />
        </div>
        <div className="grid gap-4 rounded-3xl border border-border p-4">
          <div className="h-8 rounded-2xl bg-primary/24" />
          <div className="h-8 rounded-2xl bg-primary/24" />
        </div>
        <div className="grid gap-6 rounded-3xl border border-border px-[var(--space-card-px)] py-[var(--space-card-py)]">
          <div className="h-8 rounded-2xl bg-primary/24" />
          <div className="h-8 rounded-2xl bg-primary/24" />
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="字級" wide>
        <p className="text-title tracking-tight">頁標題</p>
        <p className="text-base">內文、導航、按鈕</p>
        <p className="text-metric">指標數字</p>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
