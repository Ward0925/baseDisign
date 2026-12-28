import { PageHeader } from "@/pages/shareLogic/PageHeader";
import { GlassButton, ErrorState, LoadingState } from "@/components/ui";
import { ExampleForm } from "@/features/example/ExampleForm";
import { ExampleList } from "@/features/example/ExampleList";
import { useExamples } from "@/features/example/shareLogic/useExamples";

export function ExamplePage() {
  const { items, loading, error, saving, saveError, reload, create } = useExamples();

  return (
    <>
      <PageHeader
        eyebrow="Records"
        title="資料管理"
        description="以最小的列表與表單驗證管理流程。真正的產品領域之後再替換這裡。"
        actions={
          <GlassButton variant="capsule" onClick={() => void reload()}>
            重新整理
          </GlassButton>
        }
      />
      <div className="grid gap-6">
        <ExampleForm saving={saving} saveError={saveError} onSubmit={create} />
        {loading ? <LoadingState label="正在讀取列表…" /> : null}
        {!loading && error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : null}
        {!loading && !error ? <ExampleList items={items} /> : null}
      </div>
    </>
  );
}
