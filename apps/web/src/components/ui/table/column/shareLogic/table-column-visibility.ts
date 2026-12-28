export function glassTableColumnVisibility(
  columns: { id: string; defaultHidden?: boolean }[],
  overrides: Record<string, boolean>,
): Record<string, boolean> {
  return Object.fromEntries(
    columns.map((column) => [column.id, overrides[column.id] ?? !column.defaultHidden]),
  );
}
