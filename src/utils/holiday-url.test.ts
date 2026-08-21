import { describe, expect, it } from "vitest";
import {
  buildResultsQuery,
  hasActiveFilters,
  parseHolidayFilters,
} from "@/utils/holiday-url";

describe("parseHolidayFilters", () => {
  it("reads filter and sort values from URL search params", () => {
    const filters = parseHolidayFilters({
      minPrice: "800",
      maxPrice: "1500",
      stars: "4,5",
      facilities: "pool,Free-WiFi",
      sort: "price-asc",
    });

    expect(filters).toEqual({
      minPrice: 800,
      maxPrice: 1500,
      stars: [4, 5],
      facilities: ["pool", "free-wifi"],
      sort: "price-asc",
    });
  });

  it("defaults to recommended sort and empty filters", () => {
    expect(parseHolidayFilters({})).toEqual({
      minPrice: null,
      maxPrice: null,
      stars: [],
      facilities: [],
      sort: "recommended",
    });
  });
});

describe("buildResultsQuery", () => {
  it("preserves booking context while updating filters", () => {
    const current = new URLSearchParams(
      "location=orlando&departureDate=26-09-2026&duration=7"
    );
    const query = buildResultsQuery(current, {
      minPrice: 900,
      stars: [4],
      facilities: ["pool"],
      sort: "rating-desc",
    });
    const params = new URLSearchParams(query);

    expect(params.get("location")).toBe("orlando");
    expect(params.get("departureDate")).toBe("26-09-2026");
    expect(params.get("duration")).toBe("7");
    expect(params.get("minPrice")).toBe("900");
    expect(params.get("stars")).toBe("4");
    expect(params.get("facilities")).toBe("pool");
    expect(params.get("sort")).toBe("rating-desc");
  });

  it("clears filter params but keeps booking context and sort", () => {
    const current = new URLSearchParams(
      "location=orlando&minPrice=900&stars=4&facilities=pool&sort=price-asc"
    );
    const query = buildResultsQuery(current, { clearFilters: true });
    const params = new URLSearchParams(query);

    expect(params.get("location")).toBe("orlando");
    expect(params.get("sort")).toBe("price-asc");
    expect(params.get("minPrice")).toBeNull();
    expect(params.get("stars")).toBeNull();
    expect(params.get("facilities")).toBeNull();
  });
});

describe("hasActiveFilters", () => {
  it("detects when any filter is applied", () => {
    expect(
      hasActiveFilters({
        minPrice: null,
        maxPrice: null,
        stars: [],
        facilities: [],
        sort: "recommended",
      })
    ).toBe(false);

    expect(
      hasActiveFilters({
        minPrice: 100,
        maxPrice: null,
        stars: [],
        facilities: [],
        sort: "recommended",
      })
    ).toBe(true);
  });
});
