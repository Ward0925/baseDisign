import type { ReactNode } from "react";
import { GlassCard, GlassCardDescription, GlassCardHeader, GlassCardTitle } from "@/components/ui";
import { SpecEditor } from "./SpecEditor";
import { paramsToMarkdown, SpecMarkdown } from "./SpecMarkdown";
import type { DesignSpec, SpecParam } from "./shareLogic/types";

type SpecDocProps = {
  spec: DesignSpec;
};

export function SpecDoc({ spec }: SpecDocProps) {
  return (
    <div className="grid min-w-0 gap-6">
      <SpecSection
        title="預覽呈現"
        description="以下是目前實作的實際畫面，可切換淺色與深色確認。"
        action={<SpecEditor specId={spec.id} />}
      >
        {spec.preview}
      </SpecSection>

      <SpecSection title="使用說明" description="什麼時候用、必須遵守的規則。">
        <ul className="grid list-disc gap-2 pl-6">
          {spec.usage.map((item) => (
            <li key={item} className="text-base leading-6 text-foreground">
              {item}
            </li>
          ))}
        </ul>
      </SpecSection>

      <SpecSection title="引用方式" description="從既有模組引入，不要另寫一套外觀。">
        <div className="grid gap-4">
          {spec.imports.map((line) => (
            <SpecCode key={line} code={line} />
          ))}
          <SpecCode code={spec.example} />
        </div>
      </SpecSection>

      <SpecSection
        title="參數說明"
        description="分成引用時可使用的參數，以及調整設計規範時使用的參數。"
      >
        <div className="grid min-w-0 gap-6">
          <ParamGroup
            title="使用參數"
            description="引用時可使用的參數。"
            params={spec.usageParams}
            emptyMessage="此規範沒有引用參數。"
          />
          <ParamGroup
            title="設計參數"
            description="調整設計規範時使用的參數。"
            params={spec.designParams}
            emptyMessage="此規範沒有設計參數。"
          />
        </div>
      </SpecSection>
    </div>
  );
}

function SpecSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <GlassCard className="min-w-0">
      <GlassCardHeader>
        {action ? (
          <div className="flex items-center justify-between gap-4">
            <GlassCardTitle>{title}</GlassCardTitle>
            {action}
          </div>
        ) : (
          <GlassCardTitle>{title}</GlassCardTitle>
        )}
        <GlassCardDescription>{description}</GlassCardDescription>
      </GlassCardHeader>
      {children}
    </GlassCard>
  );
}

function ParamGroup({
  title,
  description,
  params,
  emptyMessage,
}: {
  title: string;
  description: string;
  params: SpecParam[];
  emptyMessage: string;
}) {
  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid gap-2">
        <h3 className="text-base leading-6 font-semibold text-foreground">{title}</h3>
        <p className="text-base leading-6 text-muted-foreground">{description}</p>
      </div>
      <SpecMarkdown source={paramsToMarkdown(params, emptyMessage)} />
    </div>
  );
}

function SpecCode({ code }: { code: string }) {
  return (
    <pre className="whitespace-pre-wrap break-all rounded-2xl bg-muted p-4 text-base leading-6">
      {code}
    </pre>
  );
}
