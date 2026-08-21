import { describe, expect, it } from "vitest";
import searchResults from "../../fixtures/search-results.json";
import type { BookingResponse } from "@/types/booking";
import type { HolidayFilters } from "@/types/holiday-view-model";
import { normalizeHolidays } from "@/utils/holiday-normalize";
import { deriveFilterOptions, filterHolidays } from "@/utils/holiday-filter";
import { sortHolidays } from "@/utils/holiday-sort";

const holidays = normalizeHolidays(searchResults as BookingResponse);

const baseFilters: HolidayFilters = {
  minPrice: null,
  maxPrice: null,
  stars: [],
  facilities: [],
  sort: "recommended",
};

describe("deriveFilterOptions", () => {
  it("derives facilities, stars, and price bounds from data", () => {
    const options = deriveFilterOptions(holidays);

    expect(options.minPrice).toBe(799);
    expect(options.maxPrice).toBe(2560);
    expect(options.starRatings).toEqual([5, 4, 3]);
    expect(options.facilities.some((f) => f.key === "free-wifi")).toBe(true);
    expect(options.facilities.some((f) => f.key === "pool")).toBe(true);
  });
});

describe("filterHolidays", () => {
  it("filters by price per person", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      maxPrice: 1200,
    });
    expect(result.every((h) => h.pricePerPerson <= 1200)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("filters by star rating", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      stars: [5],
    });
    expect(result).toHaveLength(1);
    expect(result[0].hotelName).toBe("Lagoon Villas");
  });

  it("filters by facilities with OR logic (any selected facility matches)", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      facilities: ["gym", "spa"],
    });

    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every((h) => {
        const keys = new Set(h.facilities.map((f) => f.key));
        return keys.has("gym") || keys.has("spa");
      })
    ).toBe(true);

    // Beach Club has pool/wifi but not gym/spa — still excluded here
    expect(result.some((h) => h.hotelId === "mco-beach-club-resort")).toBe(false);
    // Skyline has gym — included
    expect(result.some((h) => h.hotelId === "mco-skyline-grand")).toBe(true);
  });

  it("keeps a hotel when it matches one of several selected facilities", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      facilities: ["gym", "pool", "kids-club", "parking", "free-wifi"],
    });

    expect(result.some((h) => h.hotelId === "mco-beach-club-resort")).toBe(true);
  });

  it("combines price, stars, and facilities together", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      minPrice: 1000,
      maxPrice: 2000,
      stars: [4],
      facilities: ["pool"],
    });

    expect(
      result.every(
        (h) =>
          h.pricePerPerson >= 1000 &&
          h.pricePerPerson <= 2000 &&
          h.starRating === 4 &&
          h.facilities.some((f) => f.key === "pool")
      )
    ).toBe(true);
  });

  it("returns an empty list when nothing matches", () => {
    const result = filterHolidays(holidays, {
      ...baseFilters,
      minPrice: 9000,
    });
    expect(result).toEqual([]);
  });
});

describe("sortHolidays", () => {
  it("keeps recommended order stable", () => {
    const sorted = sortHolidays(holidays, "recommended");
    expect(sorted.map((h) => h.packageId)).toEqual(holidays.map((h) => h.packageId));
  });

  it("sorts price low to high", () => {
    const sorted = sortHolidays(holidays, "price-asc");
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].pricePerPerson).toBeGreaterThanOrEqual(sorted[i - 1].pricePerPerson);
    }
  });

  it("sorts rating high to low with unrated last", () => {
    const sorted = sortHolidays(holidays, "rating-desc");
    const last = sorted[sorted.length - 1];
    expect(last.starRating).toBeNull();

    const rated = sorted.filter((h) => h.starRating !== null);
    for (let i = 1; i < rated.length; i += 1) {
      expect(rated[i].starRating!).toBeLessThanOrEqual(rated[i - 1].starRating!);
    }
  });
});
