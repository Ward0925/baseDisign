"use client";

import { type ComponentProps } from "react";
import { GlassSurface } from "@/components/ui/glass";
import { cn } from "@/shareLogic/utils";

interface GlassCardProps extends ComponentProps<"div"> {
  tint?: number;
  contentClassName?: string;
}

/** A frosted glass card surface with optional header/content/footer parts. */
export function GlassCard({
  tint = 0.4,
  className,
  contentClassName,
  children,
  ...props
}: GlassCardProps) {
  return (
    <GlassSurface
      tint={tint}
      radius={24}
      panel
      opacityVar="--glass-opacity-card"
      className={cn("text-foreground", className)}
      contentClassName={contentClassName ?? "px-[var(--card-padding-px)] py-[var(--card-padding-py)]"}
      {...props}
    >
      {children}
    </GlassSurface>
  );
}

export function GlassCardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mb-[var(--card-header-margin)] flex flex-col gap-[var(--card-header-gap)]", className)}
      {...props}
    />
  );
}

export function GlassCardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("text-base font-semibold leading-6", className)} {...props} />;
}

export function GlassCardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-base leading-6 text-muted-foreground", className)} {...props} />;
}

export function GlassCardContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("text-base leading-6 text-foreground/80", className)} {...props} />;
}

export function GlassCardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-[var(--card-header-margin)] flex items-center gap-[var(--card-header-gap)]", className)}
      {...props}
    />
  );
}
