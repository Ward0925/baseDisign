import type { Example } from "@base-disign/contracts";
import {
  GlassCard,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
  EmptyState,
} from "@/components/ui";

type ExampleListProps = {
  items: Example[];
};

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("zh-TW", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ExampleList({ items }: ExampleListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="還沒有資料"
        description="送出上方表單後，列表會顯示 API 回傳的 example。"
      />
    );
  }

  return (
    <ul className="grid gap-4">
      {items.map((item) => (
        <li key={item.id}>
          <GlassCard>
            <GlassCardHeader className="mb-0 flex-row items-start justify-between gap-4">
              <div>
                <GlassCardTitle>{item.name}</GlassCardTitle>
                <GlassCardDescription>id: {item.id}</GlassCardDescription>
              </div>
              <time className="text-base leading-6 text-muted-foreground" dateTime={item.createdAt}>
                {formatTime(item.createdAt)}
              </time>
            </GlassCardHeader>
          </GlassCard>
        </li>
      ))}
    </ul>
  );
}
