export type SortField = "name" | "height" | "mass" | "birth_year";
export type SortDirection = "asc" | "desc";

export interface SortCriterion {
  field: SortField;
  direction: SortDirection;
  order: number;
}

const normalizeValue = (value: string) => {
  if (!value) return "";
  if (value === "unknown") return "";
  const asNumber = Number(value);
  if (!Number.isNaN(asNumber)) {
    return asNumber;
  }
  return value.toString().toLowerCase();
};

export const sortCharacters = <T extends Record<string, any>>( // eslint-disable-line @typescript-eslint/no-explicit-any
  list: T[],
  criteria: SortCriterion[]
) => {
  if (!criteria.length) return [...list];
  const sorted = [...list];
  sorted.sort((a, b) => {
    for (const criterion of [...criteria].sort((x, y) => x.order - y.order)) {
      const aValue = normalizeValue(a[criterion.field]);
      const bValue = normalizeValue(b[criterion.field]);
      if (aValue > bValue) {
        return criterion.direction === "asc" ? 1 : -1;
      }
      if (aValue < bValue) {
        return criterion.direction === "asc" ? -1 : 1;
      }
    }
    return 0;
  });
  return sorted;
};
