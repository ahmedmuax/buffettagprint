// The same vector paths are used in the editor and print canvas.
const leaf = ['M20 4C8 2 2 8 5 16c8 4 15-2 15-12Z', 'M5 20 16 9'];
const fish = ['M5 12c4-8 11-8 15 0-4 8-11 8-15 0Z', 'M5 12 1 7v10Z', 'M16 10h.1'];
const seed = ['M12 2c-12 8-12 17 0 20 12-3 12-12 0-20Z', 'M12 6v12'];
const wheat = ['M12 22V3', 'M12 8C5 8 5 4 5 2c5 0 7 2 7 6Zm0 6c-7 0-7-4-7-6 5 0 7 2 7 6Zm0 6c-7 0-7-4-7-6 5 0 7 2 7 6ZM12 11c7 0 7-4 7-6-5 0-7 2-7 6Zm0 6c7 0 7-4 7-6-5 0-7 2-7 6Z'];
export const INDICATORS = [
  { id: 'vegan', label: 'Vegan', group: 'dietary', paths: leaf },
  { id: 'vegetarian', label: 'Vegetarian', group: 'dietary', paths: ['M4 5 12 20 20 5', 'M12 11c0-7 4-9 9-9-1 6-4 9-9 9Z'] },
  { id: 'seafood', label: 'Seafood', group: 'dietary', paths: fish },
  { id: 'gluten', label: 'Gluten cereals', group: 'allergen', paths: wheat },
  { id: 'milk', label: 'Milk', group: 'allergen', paths: ['M8 2h8v5l3 4v11H5V11l3-4Z', 'M8 7h8', 'M5 14h14'] },
  { id: 'eggs', label: 'Eggs', group: 'allergen', paths: ['M20 14c0 11-16 11-16 0C4 7 9 2 12 2s8 5 8 12Z'] },
  { id: 'fish', label: 'Fish', group: 'allergen', paths: fish },
  { id: 'crustaceans', label: 'Crustaceans', group: 'allergen', paths: ['M3 5c15-7 24 12 10 16-5 1-9-2-9-5h6c0 3 5 2 5-1 0-5-5-6-9-5Z', 'M6 10 2 14M10 10 8 15M15 12 13 17M3 5 1 1'] },
  { id: 'molluscs', label: 'Molluscs', group: 'allergen', paths: ['M3 6c-6 8 2 12 6 14h6c4-2 12-6 6-14-4-5-14-5-18 0Z', 'M12 3v17M5 5l5 15M19 5l-5 15M2 10l7 10M22 10l-7 10'] },
  { id: 'peanuts', label: 'Peanuts', group: 'allergen', paths: ['M9 2c-6 0-8 8-4 10-4 3-2 10 4 10s8-7 4-10c4-2 2-10-4-10Z', 'M7 6h4M7 18h4M17 5c7 1 6 11 0 14'] },
  { id: 'nuts', label: 'Tree nuts', group: 'allergen', paths: seed },
  { id: 'soy', label: 'Soy', group: 'allergen', paths: ['M21 3C3 0-5 22 10 21c6 0 10-10 11-18Z', 'M7 14a2 2 0 1 0 0 .1M11 9a2 2 0 1 0 0 .1M16 6a2 2 0 1 0 0 .1'] },
  { id: 'sesame', label: 'Sesame', group: 'allergen', paths: ['M6 3c-7 8 7 8 0 0ZM17 4c-7 8 7 8 0 0ZM11 13c-7 8 7 8 0 0ZM21 13c-7 8 7 8 0 0Z'] },
  { id: 'celery', label: 'Celery', group: 'allergen', paths: ['M9 22 6 9M12 22V7M15 22l3-13', 'M6 10C-3 2 8-2 12 6c4-8 15-4 6 4M8 4l4 3 4-3'] },
  { id: 'mustard', label: 'Mustard', group: 'allergen', paths: seed },
  { id: 'lupin', label: 'Lupin', group: 'allergen', paths: ['M12 22V3', 'M12 6C1-2 1 12 12 10 23 12 23-2 12 6ZM12 14C1 6 1 20 12 18 23 20 23 6 12 14Z'] },
  { id: 'sulphites', label: 'Sulphites', group: 'allergen', paths: ['M8 2h8v7l4 10c1 2 0 3-2 3H6c-2 0-3-1-2-3L8 9Z', 'M6 16h12M8 6h8'] },
] as const;
export type IndicatorId = typeof INDICATORS[number]['id'];
export type DishIndicators = Record<string, IndicatorId[]>;
export function indicatorsFor(name: string, selections: DishIndicators) {
  return INDICATORS.filter(item => selections[name]?.includes(item.id));
}
export function toggleIndicator(selections: DishIndicators, name: string, id: IndicatorId): DishIndicators {
  const current = selections[name] ?? [];
  return { ...selections, [name]: current.includes(id) ? current.filter(value => value !== id) : [...current, id] };
}
export function indicatorRows(widths: number[], maxWidth: number, gap: number): number[][] {
  const rows: number[][] = []; let row: number[] = [], width = 0;
  widths.forEach((item, index) => {
    if (row.length && width + gap + item > maxWidth) { rows.push(row); row = []; width = 0; }
    width += (row.length ? gap : 0) + item; row.push(index);
  });
  if (row.length) rows.push(row);
  return rows;
}
