import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Ban,
  Check,
  Clock,
  FileText,
  Info,
  LoaderCircle,
  Power,
  TriangleAlert,
  X,
  CircleX,
} from "lucide-react";
import { GlassSurface } from "@/components/ui/glass";
import { cn } from "@/shareLogic/utils";

export const STATUS_BANNER_TONES = [
  "info",
  "warning",
  "error",
  "success",
  "failure",
  "running",
  "pending",
  "active",
  "disabled",
  "draft",
  "cancelled",
] as const;

export type StatusBannerTone = (typeof STATUS_BANNER_TONES)[number];

const STATUS_ICONS: Record<StatusBannerTone, LucideIcon> = {
  info: Info,
  warning: TriangleAlert,
  error: CircleX,
  success: Check,
  failure: X,
  running: LoaderCircle,
  pending: Clock,
  active: Power,
  disabled: Ban,
  draft: FileText,
  cancelled: X,
};

const ALERT_TONES = new Set<StatusBannerTone>(["warning", "error", "failure"]);

type StatusBannerProps = {
  tone: StatusBannerTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Full-width color-glass status bar. Title and children are the custom prompt. */
export function StatusBanner({ tone, title, children, action, className }: StatusBannerProps) {
  const Icon = STATUS_ICONS[tone];
  const alert = ALERT_TONES.has(tone);

  return (
    <GlassSurface
      radius={24}
      panel
      opacityVar="--glass-opacity-card"
      role={alert ? "alert" : "status"}
      className={cn("w-full", className)}
      contentClassName="flex w-full items-center gap-[var(--state-gap)] px-[var(--state-padding-px)] py-[var(--state-padding-py)]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: `var(--${tone}-glass)` }}
      />
      <Icon
        aria-hidden
        className={cn(
          "relative z-10 size-4 shrink-0",
          tone === "running" && "motion-safe:animate-spin",
        )}
        style={{ color: `var(--${tone})` }}
      />
      <div className="relative z-10 grid min-w-0 flex-1 gap-2" style={{ color: `var(--${tone})` }}>
        {title ? <p className="text-base leading-6 font-semibold">{title}</p> : null}
        {children ? <div className="text-base leading-6">{children}</div> : null}
      </div>
      {action ? <div className="relative z-10 shrink-0">{action}</div> : null}
    </GlassSurface>
  );
}
