import { AlertCircle } from "lucide-react";
import { GlassButton } from "@/components/ui/button";
import { GlassCard, GlassCardDescription, GlassCardHeader, GlassCardTitle } from "@/components/ui/card";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = "讀取失敗",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <GlassCard role="alert">
      <GlassCardHeader>
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="size-4" />
          <GlassCardTitle>{title}</GlassCardTitle>
        </div>
        <GlassCardDescription className="text-destructive/90">
          {message}
        </GlassCardDescription>
      </GlassCardHeader>
      {onRetry ? (
        <GlassButton variant="capsule" onClick={onRetry}>
          再試一次
        </GlassButton>
      ) : null}
    </GlassCard>
  );
}
