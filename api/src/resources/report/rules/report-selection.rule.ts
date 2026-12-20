export interface ReportCategory {
  id: string;
  label: string;
}

export interface ReportModality {
  label: string;
  categories: ReportCategory[];
}

const ALL_CATEGORIES = 'Todas as modalidades e categorias';
const ALL_OF_MODALITY = 'todas as categorias';
const SCOPE_SEPARATOR = ' · ';

function countCategories(modalities: ReportModality[]): number {
  return modalities.reduce((total, modality) => total + modality.categories.length, 0);
}

export function findUnknownCategoryId(
  catalog: ReportModality[],
  categoryIds: string[],
): string | undefined {
  const known = new Set(catalog.flatMap((modality) => modality.categories.map(({ id }) => id)));
  return categoryIds.find((id) => !known.has(id));
}

export function selectCategories(
  catalog: ReportModality[],
  categoryIds: string[] | undefined,
): ReportModality[] {
  if (categoryIds === undefined) {
    return catalog;
  }
  const wanted = new Set(categoryIds);
  return catalog
    .map((modality) => ({
      label: modality.label,
      categories: modality.categories.filter(({ id }) => wanted.has(id)),
    }))
    .filter((modality) => modality.categories.length > 0);
}

function describeModality(selected: ReportModality, catalog: ReportModality[]): string {
  const complete = catalog.find(({ label }) => label === selected.label);
  const covered = selected.categories.length === complete?.categories.length;
  const detail = covered
    ? ALL_OF_MODALITY
    : selected.categories.map(({ label }) => label).join(', ');
  return `${selected.label}: ${detail}`;
}

export function describeSelection(catalog: ReportModality[], selected: ReportModality[]): string {
  if (countCategories(selected) === countCategories(catalog)) {
    return ALL_CATEGORIES;
  }
  return selected.map((modality) => describeModality(modality, catalog)).join(SCOPE_SEPARATOR);
}
