import { useEffect, useState } from "react";
import { GlassButton, GlassSurface, GlassToggleGroup, GlassToggleItem, TextField } from "@/components/ui";
import { NavColorSamples } from "./shareLogic/NavColorSamples";
import {
  ACTION_TOKENS,
  FEEDBACK_TOKENS,
  PROCESS_TOKENS,
} from "./shareLogic/semantic-tokens";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

const BASE_TOKENS = [
  { name: "--background", label: "背景" },
  { name: "--foreground", label: "文字" },
  { name: "--primary", label: "主色" },
  { name: "--secondary", label: "次色" },
  { name: "--muted", label: "muted" },
  { name: "--muted-foreground", label: "次要文字" },
  { name: "--accent", label: "強調" },
  { name: "--destructive", label: "危險" },
  { name: "--border", label: "邊框" },
  { name: "--glass-focus", label: "聚焦" },
  { name: "--glass-indicator", label: "指示" },
  { name: "--scroll-thumb", label: "捲軸" },
] as const;

export function ColorPreview() {
  const [themeTick, setThemeTick] = useState(0);
  const [view, setView] = useState("list");

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setThemeTick((value) => value + 1);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <SpecPreviewLayout columns={1}>
      <SpecPreviewCard title="畫面範例">
        <GlassSurface tint={0.4} radius={24} panel contentClassName="grid gap-4 px-[var(--space-card-px)] py-[var(--space-card-py)]">
          <p className="text-title tracking-tight text-foreground">頁標題</p>
          <p className="text-base leading-6 text-foreground">內文使用主要文字色。</p>
          <p className="text-base leading-6 text-muted-foreground">次要說明文字</p>
          <div className="flex flex-wrap items-center gap-4">
            <GlassButton variant="capsule">主要操作</GlassButton>
            <GlassButton variant="capsule" selected>
              已選中
            </GlassButton>
            <GlassToggleGroup value={view} onValueChange={setView} aria-label="檢視方式">
              <GlassToggleItem value="list">列表</GlassToggleItem>
              <GlassToggleItem value="grid">卡片</GlassToggleItem>
            </GlassToggleGroup>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="名稱" name="color-preview-name" placeholder="點一下查看聚焦" />
            <TextField label="錯誤欄位" name="color-preview-error" error="請輸入名稱。" defaultValue="" />
          </div>
        </GlassSurface>
      </SpecPreviewCard>

      <SpecPreviewCard title="基礎色">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {BASE_TOKENS.map((token) => (
            <ColorSwatch
              key={`${token.name}-${themeTick}`}
              name={token.name}
              label={token.label}
            />
          ))}
        </div>
      </SpecPreviewCard>

      <SemanticGroup title="操作語意" tokens={ACTION_TOKENS} themeTick={themeTick} />
      <SemanticGroup title="回饋狀態" tokens={FEEDBACK_TOKENS} themeTick={themeTick} />
      <SemanticGroup title="流程狀態" tokens={PROCESS_TOKENS} themeTick={themeTick} />
      <NavColorSamples />
    </SpecPreviewLayout>
  );
}

function SemanticGroup({
  title,
  tokens,
  themeTick,
}: {
  title: string;
  tokens: readonly { name: string; glass: string; glassSelected: string; label: string }[];
  themeTick: number;
}) {
  return (
    <SpecPreviewCard title={title}>
      <div className="flex flex-wrap gap-4">
        {tokens.map((token) => (
          <span
            key={`${token.label}-chip-${themeTick}`}
            className="inline-flex h-12 items-center rounded-2xl px-4 text-base leading-6 font-medium"
            style={{
              background: `var(${token.glass})`,
              color: `var(${token.name})`,
            }}
          >
            {token.label}
          </span>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tokens.map((token) => (
          <ColorSwatch
            key={`${token.name}-${themeTick}`}
            name={token.name}
            label={token.label}
            glass={token.glass}
            glassSelected={token.glassSelected}
          />
        ))}
      </div>
    </SpecPreviewCard>
  );
}

function ColorSwatch({
  name,
  label,
  glass,
  glassSelected,
}: {
  name: string;
  label: string;
  glass?: string;
  glassSelected?: string;
}) {
  const value =
    typeof window === "undefined"
      ? ""
      : getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  return (
    <div className="grid gap-2">
      {glass ? (
        <div className={glassSelected ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}>
          <SwatchBlock name={name} caption="語意色" />
          <SwatchBlock name={glass} caption="玻璃" />
          {glassSelected ? <SwatchBlock name={glassSelected} caption="選中玻璃" /> : null}
        </div>
      ) : (
        <div
          className="h-16 rounded-2xl border border-border"
          style={{ background: `var(${name})` }}
        />
      )}
      <p className="text-base leading-6 font-semibold">{label}</p>
      <p className="text-base leading-6 text-muted-foreground">{name}</p>
      <p className="text-base leading-6 text-muted-foreground">{value || "讀取中"}</p>
    </div>
  );
}

function SwatchBlock({ name, caption }: { name: string; caption: string }) {
  return (
    <div className="grid gap-2">
      <div
        className="h-16 rounded-2xl border border-border"
        style={{ background: `var(${name})` }}
      />
      <p className="text-base leading-6 text-muted-foreground">{caption}</p>
    </div>
  );
}
