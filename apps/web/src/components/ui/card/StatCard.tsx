import type { ReactNode } from "react";
import { GlassCard } from "./glass-card";
import type { GlassButtonTone } from "@/components/ui/button";
import { readCssPx } from "@/components/ui/shareLogic/css-token";
import { cn } from "@/shareLogic/utils";

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  tone?: GlassButtonTone;
  className?: string;
};

/** Compact metric card: with hint, label and hint sit left and the value is vertically centered on the right; without hint, label sits above the value. */
export function StatCard({ label, value, hint, tone, className }: StatCardProps) {
  const accent = tone ? `var(--${tone})` : undefined;
  const valueClassName = "text-metric font-semibold";

  return (
    <GlassCard className={className} contentClassName="px-[var(--stat-card-padding-px)] py-[var(--stat-card-padding-py)]">
      {hint ? (
        <div className="flex items-center justify-between gap-4">
          <div className="grid min-w-0 gap-2">
            <p className="text-base leading-6 text-muted-foreground">{label}</p>
            <p className="text-base leading-6 text-muted-foreground">{hint}</p>
          </div>
          <p className={cn("shrink-0", valueClassName)} style={{ color: accent }}>
            {value}
          </p>
        </div>
      ) : (
        <div className="grid gap-2">
          <p className="text-base leading-6 text-muted-foreground">{label}</p>
          <p className={valueClassName} style={{ color: accent }}>
            {value}
          </p>
        </div>
      )}
    </GlassCard>
  );
}

export function StatCardGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const columns = readStatCardColumns();
  const gap = readCssPx("--stat-card-gap", 8);
  const minCard = readCssPx("--stat-card-min-width", 192);

  return (
    <div
      className={cn("grid gap-[var(--stat-card-gap)]", className)}
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${minCard}px, calc((100% - ${(columns - 1) * gap}px) / ${columns}))), 1fr))`,
      }}
    >
      {children}
    </div>
  );
}

function readStatCardColumns(): number {
  if (typeof document === "undefined") return 3;
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--stat-card-columns"),
  );
  if (Number.isNaN(value)) return 3;
  return Math.min(6, Math.max(1, Math.round(value)));
}
