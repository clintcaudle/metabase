import {
  SELECTED_COLUMN_NAME,
  findSelectedColumnIndex,
  getSelectedRowIndexes,
  hasSelectedColumn,
  isSelectedValue,
} from "./CarinaSelection";

describe("findSelectedColumnIndex", () => {
  it("finds the selected column by name", () => {
    const cols = [{ name: "id" }, { name: SELECTED_COLUMN_NAME }];
    expect(findSelectedColumnIndex(cols)).toBe(1);
    expect(hasSelectedColumn(cols)).toBe(true);
  });

  it("returns -1 when the column is absent", () => {
    const cols = [{ name: "id" }, { name: "lat" }];
    expect(findSelectedColumnIndex(cols)).toBe(-1);
    expect(hasSelectedColumn(cols)).toBe(false);
  });
});

describe("isSelectedValue", () => {
  it("treats non-zero numbers as selected", () => {
    expect(isSelectedValue(1)).toBe(true);
    expect(isSelectedValue(0)).toBe(false);
  });

  it("treats booleans as-is", () => {
    expect(isSelectedValue(true)).toBe(true);
    expect(isSelectedValue(false)).toBe(false);
  });

  it("accepts common string spellings of true", () => {
    expect(isSelectedValue("1")).toBe(true);
    expect(isSelectedValue("true")).toBe(true);
    expect(isSelectedValue("TRUE")).toBe(true);
    expect(isSelectedValue("t")).toBe(true);
    expect(isSelectedValue("0")).toBe(false);
    expect(isSelectedValue("false")).toBe(false);
    expect(isSelectedValue("")).toBe(false);
  });

  it("treats null as not selected", () => {
    expect(isSelectedValue(null)).toBe(false);
  });
});

describe("getSelectedRowIndexes", () => {
  const rows = [
    [1, 0],
    [2, 1],
    [3, "true"],
    [4, null],
  ];

  it("returns the indexes of selected rows", () => {
    expect(getSelectedRowIndexes(rows, 1)).toEqual([1, 2]);
  });

  it("returns nothing for a missing column index", () => {
    expect(getSelectedRowIndexes(rows, -1)).toEqual([]);
  });
});
