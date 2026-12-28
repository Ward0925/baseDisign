export function filterGlassTableRows<T>(
  rows: T[],
  columns: { id: string; text: (row: T) => string }[],
  query: string,
  columnVisibility: Record<string, boolean>,
): T[] {
  if (query === "") return rows;

  const keyword = query.toLowerCase();
  const searchable = columns.filter((column) => columnVisibility[column.id] !== false);

  return rows.filter((row) =>
    searchable.some((column) => column.text(row).toLowerCase().includes(keyword)),
  );
}
