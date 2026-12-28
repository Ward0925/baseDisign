import { GlassButton } from "@/components/ui";
import { NavColorSamples } from "./shareLogic/NavColorSamples";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function HeaderPreview() {
  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard title="頁首">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-base leading-6 font-semibold tracking-wide text-muted-foreground uppercase">
              Records
            </p>
            <h2 className="font-heading text-title tracking-tight">資料管理</h2>
            <p className="mt-4 text-base leading-6 text-muted-foreground">
              每頁先放 PageHeader，右側只放該頁主操作。
            </p>
          </div>
          <GlassButton variant="capsule">重新整理</GlassButton>
        </header>
      </SpecPreviewCard>
      <NavColorSamples />
    </SpecPreviewLayout>
  );
}
