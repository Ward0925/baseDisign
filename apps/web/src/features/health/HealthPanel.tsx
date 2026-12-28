import {
  Badge,
  GlassButton,
  GlassCard,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
  ErrorState,
  LoadingState,
} from "@/components/ui";
import { useHealth } from "./shareLogic/useHealth";

export function HealthPanel() {
  const { data, loading, error, reload } = useHealth();

  if (loading) {
    return <LoadingState label="正在檢查 API 與核心狀態…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void reload()} />;
  }

  if (!data) {
    return <ErrorState message="沒有取得健康檢查資料。" onRetry={() => void reload()} />;
  }

  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <Badge>status: {data.status}</Badge>
        <GlassButton variant="capsule" onClick={() => void reload()}>
          重新檢查
        </GlassButton>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <GlassCardHeader>
            <GlassCardDescription>API</GlassCardDescription>
            <GlassCardTitle>{data.api.name}</GlassCardTitle>
            <GlassCardDescription>version {data.api.version}</GlassCardDescription>
          </GlassCardHeader>
        </GlassCard>
        <GlassCard>
          <GlassCardHeader>
            <GlassCardDescription>Rust core</GlassCardDescription>
            <GlassCardTitle>{data.core.name}</GlassCardTitle>
            <GlassCardDescription>version {data.core.version}</GlassCardDescription>
          </GlassCardHeader>
        </GlassCard>
      </div>
    </section>
  );
}
