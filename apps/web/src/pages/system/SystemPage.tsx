import { PageHeader } from "@/pages/shareLogic/PageHeader";
import { HealthPanel } from "@/features/health/HealthPanel";

export function SystemPage() {
  return (
    <>
      <PageHeader
        eyebrow="System"
        title="系統狀態"
        description="確認前端能否讀到 API 與 Rust 核心。後端尚未啟動時，會顯示連線失敗。"
      />
      <HealthPanel />
    </>
  );
}
