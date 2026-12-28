const fallbackKeys = new WeakMap<object, string>();
let fallbackCount = 0;

export function glassTableFallbackRowKey(row: object): string {
  const id = (row as { id?: unknown }).id;
  if (typeof id === "string" || typeof id === "number") return String(id);
  let key = fallbackKeys.get(row);
  if (!key) {
    fallbackCount += 1;
    key = `row-${fallbackCount}`;
    fallbackKeys.set(row, key);
  }
  return key;
}

export function keepGlassTableRowKey(from: object, to: object) {
  const key = fallbackKeys.get(from);
  if (key && from !== to) fallbackKeys.set(to, key);
}
