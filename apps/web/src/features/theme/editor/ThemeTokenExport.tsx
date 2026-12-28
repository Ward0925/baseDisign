import { useMemo, useState } from "react";
import { GlassButton, ScrollArea } from "@/components/ui";
import { useTokens } from "../TokenProvider";

export function ThemeTokenExport({ keys }: { keys: readonly string[] }) {
  const { exportCss } = useTokens();
  const [copied, setCopied] = useState(false);
  const css = useMemo(() => exportCss(keys), [exportCss, keys]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="grid min-w-0 gap-2 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base leading-6 font-semibold">元件參數</p>
        <GlassButton variant="capsule" size="sm" tone="query" onClick={() => void copy()}>
          {copied ? "已複製" : "複製"}
        </GlassButton>
      </div>
      <ScrollArea
        axis="y"
        className="h-48 rounded-2xl border border-border"
        viewportClassName="h-full"
      >
        <pre
          aria-label="元件參數"
          tabIndex={0}
          className="whitespace-pre-wrap break-all p-4 text-base leading-6 text-foreground outline-none"
        >
          {css}
        </pre>
      </ScrollArea>
    </section>
  );
}
