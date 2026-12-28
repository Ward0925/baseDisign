import { LoaderCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/card";
import { Skeleton } from "./skeleton";

type LoadingStateProps = {
  label?: string;
};

export function LoadingState({ label = "載入中…" }: LoadingStateProps) {
  return (
    <GlassCard role="status" aria-live="polite">
      <div className="mb-[var(--state-gap)] flex items-center gap-2">
        <LoaderCircle
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground motion-safe:animate-spin"
        />
        <p className="text-base leading-6 text-muted-foreground">{label}</p>
      </div>
      <div className="grid gap-[var(--state-gap)]">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
    </GlassCard>
  );
}
