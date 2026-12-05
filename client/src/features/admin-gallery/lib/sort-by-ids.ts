export function sortByIds<T extends { id: string }>(items: T[], orderedIds: string[]): T[] {
  const positions = new Map(orderedIds.map((id, index) => [id, index]));
  const positionOf = (item: T): number => positions.get(item.id) ?? orderedIds.length;
  return [...items].sort((first, second) => positionOf(first) - positionOf(second));
}
