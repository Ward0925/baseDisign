import type { ReactNode } from "react";
import { GlassCard, GlassCardDescription, GlassCardHeader, GlassCardTitle } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <GlassCard>
      <GlassCardHeader>
        <GlassCardTitle>{title}</GlassCardTitle>
        <GlassCardDescription>{description}</GlassCardDescription>
      </GlassCardHeader>
      {action}
    </GlassCard>
  );
}
