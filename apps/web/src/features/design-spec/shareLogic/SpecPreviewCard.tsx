import type { ReactNode } from "react";
import {
  GlassCard,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ui";
import { cn } from "@/shareLogic/utils";

type SpecPreviewLayoutProps = {
  children: ReactNode;
  className?: string;
  columns?: 1 | 2;
};

export function SpecPreviewLayout({
  children,
  className,
  columns = 2,
}: SpecPreviewLayoutProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 gap-4",
        columns === 2 ? "md:grid-cols-2" : null,
        className,
      )}
    >
      {children}
    </div>
  );
}

type SpecPreviewCardProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  wide?: boolean;
};

export function SpecPreviewCard({
  title,
  description,
  children,
  className,
  wide = false,
}: SpecPreviewCardProps) {
  return (
    <GlassCard className={cn("min-w-0", wide ? "md:col-span-2" : null, className)}>
      {title || description ? (
        <GlassCardHeader>
          {title ? <GlassCardTitle>{title}</GlassCardTitle> : null}
          {description ? <GlassCardDescription>{description}</GlassCardDescription> : null}
        </GlassCardHeader>
      ) : null}
      <div className="grid min-w-0 gap-4">{children}</div>
    </GlassCard>
  );
}
