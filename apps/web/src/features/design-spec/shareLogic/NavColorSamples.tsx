import { NAV_COLOR_FIELDS } from "@/features/theme/shareLogic/tokens";
import { SpecPreviewCard } from "./SpecPreviewCard";

export function NavColorSamples() {
  return (
    <SpecPreviewCard title="導航色">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          {NAV_COLOR_FIELDS.map((field) => (
            <div
              key={field.key}
              className="nav-item rounded-2xl px-4 py-2 text-base leading-6 text-foreground"
              style={{ background: `var(${field.key})` }}
            >
              {field.label}
            </div>
          ))}
        </div>
        <div className="grid content-start gap-4">
          <div className="flex flex-wrap gap-2">
            {NAV_COLOR_FIELDS.map((field) => (
              <div
                key={field.key}
                className="nav-item grid size-12 place-items-center rounded-2xl text-base leading-6 text-foreground"
                style={{ background: `var(${field.key})` }}
              >
                {field.label.slice(-1)}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {NAV_COLOR_FIELDS.map((field) => (
              <div
                key={field.key}
                className="nav-item rounded-2xl px-4 py-2 text-base leading-6 text-foreground"
                style={{ background: `var(${field.key})` }}
              >
                {field.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SpecPreviewCard>
  );
}
