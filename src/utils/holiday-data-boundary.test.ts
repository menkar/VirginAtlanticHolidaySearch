import { describe, expect, it } from "vitest";
import searchResults from "../../fixtures/search-results.json";
import { validateBookingResponse } from "@/utils/holiday-validate";
import { normalizeHolidays } from "@/utils/holiday-normalize";
import { deriveFilterOptions } from "@/utils/holiday-filter";

/**
 * README → Data section coverage against the real fixture
 * (fixtures/search-results.json is never modified).
 */
describe("README Data section — fixture as service boundary", () => {
  const validated = validateBookingResponse(searchResults);
  const holidays = normalizeHolidays(validated);
  const options = deriveFilterOptions(holidays);

  it("uses the fixture as source of truth (no live API payload)", () => {
    expect(validated.holidays.length).toBe(searchResults.holidays.length);
    expect(holidays.length).toBe(6);
  });

  it("handles varied prices", () => {
    const prices = holidays.map((h) => h.pricePerPerson).sort((a, b) => a - b);
    expect(prices[0]).toBe(799);
    expect(prices[prices.length - 1]).toBe(2560);
    expect(options.minPrice).toBe(799);
    expect(options.maxPrice).toBe(2560);
  });

  it("handles facilities and derives options from data", () => {
    expect(options.facilities.some((f) => f.key === "pool")).toBe(true);
    expect(options.facilities.some((f) => f.key === "spa")).toBe(true);
  });

  it("handles rating formats (number, string, Unrated)", () => {
    expect(holidays.some((h) => h.starRating === 5)).toBe(true);
    expect(holidays.some((h) => h.starRating === 4)).toBe(true);
    expect(holidays.some((h) => h.starRating === 3)).toBe(true);
    expect(holidays.some((h) => h.starRating === null)).toBe(true);
    expect(holidays.some((h) => h.vRating === 4.5)).toBe(true);
  });

  it("preserves selected dates (including when they differ from departure)", () => {
    const offsets = holidays.filter((h) => h.selectedDate !== h.departureDate);
    expect(offsets.length).toBeGreaterThan(0);
  });

  it("keeps duplicate hotels with different board bases as separate packages", () => {
    const beach = holidays.filter((h) => h.hotelId === "mco-beach-club-resort");
    expect(beach).toHaveLength(2);
    expect(new Set(beach.map((h) => h.boardBasis)).size).toBe(2);
  });

  it("dedupes inconsistent facility casing", () => {
    const skyline = holidays.find((h) => h.hotelId === "mco-skyline-grand")!;
    expect(skyline.facilities.filter((f) => f.key === "free-wifi")).toHaveLength(1);
  });

  it("keeps long hotel names intact for UI truncation", () => {
    expect(
      holidays.some((h) =>
        h.hotelName.includes("Exceptionally Long Descriptive Hotel Name")
      )
    ).toBe(true);
  });

  it("handles missing image and empty facility data", () => {
    const budget = holidays.find((h) => h.hotelId === "mco-budget-inn")!;
    expect(budget.imageUrl).toBeNull();
    expect(budget.facilities).toEqual([]);
  });
});
