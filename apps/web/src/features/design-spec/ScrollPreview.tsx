import { ScrollArea } from "@/components/ui";
import { SpecPreviewCard, SpecPreviewLayout } from "./shareLogic/SpecPreviewCard";

export function ScrollPreview() {
  return (
    <SpecPreviewLayout>
      <SpecPreviewCard title="直向捲軸">
        <ScrollArea axis="y" className="h-48 rounded-2xl">
          <div className="grid gap-2 p-4">
            {Array.from({ length: 8 }, (_, index) => (
              <p key={index} className="text-base leading-6">
                直向捲動列 {index + 1}
              </p>
            ))}
          </div>
        </ScrollArea>
      </SpecPreviewCard>
      <SpecPreviewCard title="橫向捲軸">
        <ScrollArea axis="x" className="rounded-2xl">
          <div className="flex w-max gap-4 p-4">
            {Array.from({ length: 8 }, (_, index) => (
              <p key={index} className="text-base leading-6">
                橫向 {index + 1}
              </p>
            ))}
          </div>
        </ScrollArea>
      </SpecPreviewCard>
    </SpecPreviewLayout>
  );
}
