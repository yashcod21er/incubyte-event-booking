import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, getDateShortcuts, hasFilters, toApiParams, validateFilters } from "./filters";

describe("filters", () => {
  it("sends only the filters in use", () => {
    expect(toApiParams({ ...EMPTY_FILTERS, name: " jazz ", maxPrice: "0" })).toEqual({
      name: "jazz",
      maxPrice: "0",
    });
  });

  it("covers the whole local day at both ends of the date range", () => {
    const params = toApiParams({
      ...EMPTY_FILTERS,
      startDate: "2026-12-19",
      endDate: "2026-12-19",
    });

    expect(new Date(params.startDate)).toEqual(new Date(2026, 11, 19, 0, 0, 0, 0));
    expect(new Date(params.endDate)).toEqual(new Date(2026, 11, 19, 23, 59, 59, 999));
  });

  it("ignores spaces when deciding whether anything is filtered", () => {
    expect(hasFilters({ ...EMPTY_FILTERS, venue: "  " })).toBe(false);
  });

  it("rejects ranges that run backwards", () => {
    const errors = validateFilters({
      ...EMPTY_FILTERS,
      startDate: "2026-12-20",
      endDate: "2026-12-19",
      minPrice: "900",
      maxPrice: "1000",
    });
    expect(Object.keys(errors)).toEqual(["endDate"]);
    expect(validateFilters({ ...EMPTY_FILTERS, minPrice: "900", maxPrice: "80" })).toHaveProperty("maxPrice");
  });

  it.each([
    ["a weekday", new Date(2026, 11, 16), "2026-12-19", "2026-12-20"],
    ["Saturday", new Date(2026, 11, 19), "2026-12-19", "2026-12-20"],
    ["Sunday", new Date(2026, 11, 20), "2026-12-20", "2026-12-20"],
  ])("works out this weekend on %s", (_, today, startDate, endDate) => {
    expect(getDateShortcuts(today)[0]).toEqual({ label: "This weekend", startDate, endDate });
  });
});
