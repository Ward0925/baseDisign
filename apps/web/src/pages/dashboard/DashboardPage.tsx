import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/pages/shareLogic/PageHeader";
import {
  Badge,
  GlassButton,
  GlassCard,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
  StatCard,
  StatCardGrid,
} from "@/components/ui";
import { useTokens } from "@/features/theme/TokenProvider";
import { useExamples } from "@/features/example/shareLogic/useExamples";
import { useHealth } from "@/features/health/shareLogic/useHealth";

export function DashboardPage() {
  const navigate = useNavigate();
  const health = useHealth();
  const examples = useExamples();
  useTokens();

  const systemLabel = health.loading
    ? "檢查中"
    : health.data
      ? "正常"
      : "離線";

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="首頁"
        description="以 Website Glass 介面掌握系統狀態與資料作業。後端尚未啟動時，指標會顯示離線，這是目前的預期畫面。"
      />

      <StatCardGrid>
        <StatCard
          label="系統狀態"
          value={systemLabel}
          hint={health.data ? `API ${health.data.api.version}` : "等待 API 連線"}
        />
        <StatCard
          label="Rust 核心"
          value={health.data?.core.version ?? "—"}
          hint={health.data ? health.data.core.name : "核心尚未回報"}
        />
        <StatCard
          label="資料筆數"
          value={examples.error ? "—" : String(examples.items.length)}
          hint={examples.loading ? "讀取中" : "記憶體骨架資料"}
        />
      </StatCardGrid>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard>
          <GlassCardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <GlassCardTitle>服務健康</GlassCardTitle>
                <GlassCardDescription>
                  前端只透過 HTTP 讀取 API 與核心狀態。
                </GlassCardDescription>
              </div>
              <Badge variant={health.data ? "default" : "secondary"}>
                {systemLabel}
              </Badge>
            </div>
          </GlassCardHeader>
          <GlassCardFooter>
            <GlassButton variant="capsule" onClick={() => navigate("/system")}>
              查看系統狀態
            </GlassButton>
            <GlassButton variant="capsule" onClick={() => navigate("/examples")}>
              前往資料管理
            </GlassButton>
          </GlassCardFooter>
        </GlassCard>

        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>作業提示</GlassCardTitle>
            <GlassCardDescription>
              右上角「主題」可開啟抽屜，調整外觀、背景、配色、按鈕與玻璃透明度。
            </GlassCardDescription>
          </GlassCardHeader>
        </GlassCard>
      </section>
    </>
  );
}
