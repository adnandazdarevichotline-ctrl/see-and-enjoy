export function listItems(result) {
  if (Array.isArray(result)) return result;
  return result?.items ?? [];
}