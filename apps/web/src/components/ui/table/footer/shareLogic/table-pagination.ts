export type TablePageItem = number | "ellipsis";

export function visibleTablePages(current: number, pageCount: number): TablePageItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, pageCount, current]);
  if (current - 1 >= 1) pages.add(current - 1);
  if (current + 1 <= pageCount) pages.add(current + 1);

  const sorted = [...pages].sort((left, right) => left - right);
  const items: TablePageItem[] = [];
  for (const page of sorted) {
    const previous = items[items.length - 1];
    if (typeof previous === "number" && page - previous > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  }
  return items;
}
