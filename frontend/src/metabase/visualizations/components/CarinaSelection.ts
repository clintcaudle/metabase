import type { DatasetColumn, RowValue, RowValues } from "metabase-types/api";

export const SELECTED_COLUMN_NAME = "Map Plotting__selected";

export function findSelectedColumnIndex(
  cols: Pick<DatasetColumn, "name">[],
): number {
  return cols.findIndex((col) => col.name === SELECTED_COLUMN_NAME);
}

export function hasSelectedColumn(
  cols: Pick<DatasetColumn, "name">[],
): boolean {
  return findSelectedColumnIndex(cols) >= 0;
}

// The selected flag is computed in SQL, and drivers express booleans as
// 1/0, true/false, or "1"/"true" depending on the database.
export function isSelectedValue(value: RowValue): boolean {
  if (typeof value === "number") {
    return value !== 0;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "1" || normalized === "true" || normalized === "t";
  }
  return false;
}

export function getSelectedRowIndexes(
  rows: RowValues[],
  selectedColumnIndex: number,
): number[] {
  if (selectedColumnIndex < 0) {
    return [];
  }
  return rows.flatMap((row, index) =>
    isSelectedValue(row[selectedColumnIndex]) ? [index] : [],
  );
}
