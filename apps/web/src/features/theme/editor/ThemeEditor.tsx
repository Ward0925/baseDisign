import { useId, useMemo, useState } from "react";
import { GlassButton, GlassDrawer } from "@/components/ui";
import { ThemeColorRow } from "./ThemeColorRow";
import { ThemeNumberRow } from "./ThemeNumberRow";
import { ThemeTokenExport } from "./ThemeTokenExport";

export type ThemeEditorField = {
  key: string;
  label: string;
};

export type ThemeEditorColorField = ThemeEditorField & {
  withAlpha?: boolean;
};

export type ThemeEditorProps = {
  title?: string;
  description?: string;
  colorFields?: readonly ThemeEditorColorField[];
  opacityFields?: readonly ThemeEditorField[];
  typeFields?: readonly ThemeEditorField[];
  spaceFields?: readonly ThemeEditorField[];
  radiusFields?: readonly ThemeEditorField[];
  countFields?: readonly ThemeEditorField[];
  layoutFields?: readonly ThemeEditorField[];
};

const EMPTY: readonly ThemeEditorField[] = [];

export function ThemeEditor({
  title = "調適",
  description,
  colorFields = EMPTY,
  opacityFields = EMPTY,
  typeFields = EMPTY,
  spaceFields = EMPTY,
  radiusFields = EMPTY,
  countFields = EMPTY,
  layoutFields = EMPTY,
}: ThemeEditorProps) {
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const numberFields = useMemo(
    () => [...opacityFields, ...spaceFields, ...radiusFields, ...typeFields, ...countFields, ...layoutFields],
    [opacityFields, spaceFields, radiusFields, typeFields, countFields, layoutFields],
  );
  const keys = useMemo(
    () => [...colorFields, ...numberFields].map((field) => field.key),
    [colorFields, numberFields],
  );

  return (
    <>
      <GlassButton
        variant="capsule"
        size="sm"
        tone="edit"
        data-drawer-trigger={triggerId}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        調適
      </GlassButton>
      <GlassDrawer
        open={open}
        onOpenChange={setOpen}
        title={title}
        side="right"
        overlay={false}
        closeOnOutside={false}
        push
        triggerId={triggerId}
        footerFull
        footer={<ThemeTokenExport keys={keys} />}
      >
        {description ? <p className="text-base leading-6 text-muted-foreground">{description}</p> : null}
        <div role="group" aria-label="調適項目" className="grid min-w-0 gap-4 p-2">
          {colorFields.map((field) => (
            <ThemeColorRow
              key={field.key}
              tokenKey={field.key}
              label={field.label}
              withAlpha={field.withAlpha}
            />
          ))}
          {numberFields.map((field) => (
            <ThemeNumberRow key={field.key} tokenKey={field.key} label={field.label} />
          ))}
        </div>
      </GlassDrawer>
    </>
  );
}
