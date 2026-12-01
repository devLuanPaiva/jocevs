export type ColumnIndexes = Record<string, number>;

interface CategoryReference {
  id: string;
  sport: string;
  name: string;
}

export function normalizeCell(text: string): string {
  return text.trim().toLocaleLowerCase('pt-BR');
}

export function indexColumns(header: string[]): ColumnIndexes {
  return Object.fromEntries(header.map((column, index) => [normalizeCell(column), index]));
}

export function findMissingColumns(indexes: ColumnIndexes, required: string[]): string[] {
  return required.filter((column) => indexes[column] === undefined);
}

export function readCell(cells: string[], indexes: ColumnIndexes, column: string): string {
  const index = indexes[column];
  return index === undefined ? '' : (cells[index] ?? '').trim();
}

export function findCategoryId(
  categories: CategoryReference[],
  sport: string,
  categoryName: string,
): string | null {
  const found = categories.find(
    (category) =>
      normalizeCell(category.sport) === normalizeCell(sport) &&
      normalizeCell(category.name) === normalizeCell(categoryName),
  );
  return found?.id ?? null;
}
