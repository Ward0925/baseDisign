import { Badge, EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function StatePreview() {
  return (
    <SpecPreviewLayout>
      <SpecPreviewCard title="短狀態">
        <div className="flex flex-wrap gap-2">
          <Badge>預設</Badge>
          <Badge variant="secondary">次要</Badge>
          <Badge variant="destructive">失敗</Badge>
          <Badge variant="outline">外框</Badge>
        </div>
      </SpecPreviewCard>
      <SpecPreviewCard title="載入中">
        <LoadingState label="正在讀取…" />
      </SpecPreviewCard>
      <SpecPreviewCard title="失敗">
        <ErrorState message="目前連不到 API。請確認後端是否已啟動。" onRetry={() => undefined} />
      </SpecPreviewCard>
      <SpecPreviewCard title="空白">
        <EmptyState title="尚無資料" description="建立第一筆資料後，列表會出現在這裡。" />
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
