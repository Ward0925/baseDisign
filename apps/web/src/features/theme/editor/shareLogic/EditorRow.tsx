import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { GlassButton, GlassTooltip } from "@/components/ui";
import { useTokens } from "../../TokenProvider";

export type EditorRowProps = {
  tokenKey: string;
  label: string;
};

export function EditorRow({
  tokenKey,
  label,
  htmlFor,
  children,
}: EditorRowProps & {
  htmlFor?: string;
  children: ReactNode;
}) {
  const { isModified, resetToken } = useTokens();
  const Label = htmlFor ? "label" : "span";
  return (
    <div className="grid min-h-8 min-w-0 grid-cols-[minmax(0,1fr)_8rem_auto] items-center gap-2">
      <GlassTooltip block content={tokenKey}>
        <Label htmlFor={htmlFor} className="min-w-0 text-base leading-6">
          {label}
        </Label>
      </GlassTooltip>
      <div className="min-w-0">{children}</div>
      <GlassTooltip content={`還原${label}`}>
      <GlassButton
        size="sm"
        aria-label={`還原${label}`}
        disabled={!isModified(tokenKey)}
        onClick={() => resetToken(tokenKey)}
      >
        <RotateCcw className="size-4" />
      </GlassButton>
      </GlassTooltip>
    </div>
  );
}
