import type { ReactNode } from "react";

export type SpecParam = {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
};

export type DesignSpec = {
  id: string;
  path: string;
  title: string;
  eyebrow: string;
  description: string;
  usage: string[];
  imports: string[];
  example: string;
  usageParams: SpecParam[];
  designParams: SpecParam[];
  preview: ReactNode;
};
