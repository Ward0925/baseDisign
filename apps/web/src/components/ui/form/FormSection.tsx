import type { ReactNode } from "react";
import {
  GlassCard,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ui/card";
import { FormFieldGrid } from "./shareLogic/FormFieldGrid";
import { useFormColumns, type FormColumns } from "@/components/ui/shareLogic/form-columns";
import { cn } from "@/shareLogic/utils";

type FormSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  footerAlign?: "left" | "right";
  columns?: FormColumns;
  className?: string;
};

export function FormSection({
  title,
  description,
  children,
  footer,
  footerAlign = "right",
  columns,
  className,
}: FormSectionProps) {
  const tokenColumns = useFormColumns();
  const columnCount = columns ?? tokenColumns;

  return (
    <GlassCard className={className}>
      <GlassCardHeader>
        <GlassCardTitle>{title}</GlassCardTitle>
        {description ? <GlassCardDescription>{description}</GlassCardDescription> : null}
      </GlassCardHeader>
      <FormFieldGrid columns={columnCount}>{children}</FormFieldGrid>
      {footer ? (
        <GlassCardFooter
          className={cn(footerAlign === "right" ? "justify-end" : "justify-start")}
        >
          {footer}
        </GlassCardFooter>
      ) : null}
    </GlassCard>
  );
}
