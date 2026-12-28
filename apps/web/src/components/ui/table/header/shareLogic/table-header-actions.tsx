import type { ReactNode } from "react";
import { GlassSurface } from "@/components/ui/glass";
import { GlassTooltip } from "@/components/ui/tooltip";
import { cn } from "@/shareLogic/utils";

type TableHeaderActionProps = {
  label: string;
  onClick: () => void;
  children: ReactNode;
};

export function TableHeaderAction({ label, onClick, children }: TableHeaderActionProps) {
  return (
    <GlassTooltip content={label}>
      <button
        type="button"
        aria-label={label}
        className={cn(
          "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground",
        )}
        onClick={onClick}
      >
        {children}
      </button>
    </GlassTooltip>
  );
}

export function TableHeaderActions({ children }: { children: ReactNode }) {
  return (
    <GlassSurface
      tint={0.4}
      opacityVar="--glass-opacity-toggle"
      radius={9999}
      className="relative inline-flex h-8 p-0"
    >
      <div role="group" aria-label="表格操作" className="relative flex h-8 items-center gap-0">
        {children}
      </div>
    </GlassSurface>
  );
}
