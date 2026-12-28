export function moveGlassTableColumn(order: string[], fromId: string, toId: string): string[] {
  if (fromId === toId) return order;
  const fromIndex = order.indexOf(fromId);
  const toIndex = order.indexOf(toId);
  if (fromIndex < 0 || toIndex < 0) return order;
  const next = [...order];
  next.splice(fromIndex, 1);
  next.splice(toIndex, 0, fromId);
  return next;
}

export function syncGlassTableColumnOrder(order: string[], columnIds: string[]): string[] {
  const kept = order.filter((id) => columnIds.includes(id));
  const added = columnIds.filter((id) => !kept.includes(id));
  return [...kept, ...added];
}
