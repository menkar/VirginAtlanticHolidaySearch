import { describe, expect, it } from "vitest";
import searchResults from "../../fixtures/search-results.json";
import type { BookingResponse } from "@/types/booking";
import { normalizeHolidays, parseRating, toFacilityKey } from "@/utils/holiday-normalize";
import { resolveHolidayImage } from "@/utils/holiday-images";

const fixture = searchResults as BookingResponse;

describe("parseRating", () => {
  it("accepts number and numeric string ratings", () => {
    expect(parseRating(4)).toBe(4);
    expect(parseRating("4")).toBe(4);
    expect(parseRating("4.5")).toBe(4.5);
  });

  it("treats Unrated / empty as null", () => {
    expect(parseRating("Unrated")).toBeNull();
    expect(parseRating("")).toBeNull();
    expect(parseRating(null)).toBeNull();
  });
});

describe("facility casing", () => {
  it("normalizes facility keys case-insensitively", () => {
    expect(toFacilityKey("Free WiFi")).toBe("free-wifi");
    expect(toFacilityKey("free wifi")).toBe("free-wifi");
  });
});

describe("normalizeHolidays", () => {
  const holidays = normalizeHolidays(fixture);

  it("maps all fixture packages to view models", () => {
    expect(holidays).toHaveLength(fixture.holidays.length);
  });

  it("dedupes inconsistently cased facilities on a hotel", () => {
    const skyline = holidays.find((h) => h.hotelId === "mco-skyline-grand");
    expect(skyline).toBeDefined();
    const wifiKeys = skyline!.facilities.filter((f) => f.key === "free-wifi");
    expect(wifiKeys).toHaveLength(1);
  });

  it("keeps duplicate hotels with different board bases as separate packages", () => {
    const beachClubs = holidays.filter((h) => h.hotelId === "mco-beach-club-resort");
    expect(beachClubs.length).toBeGreaterThanOrEqual(2);
    const boards = new Set(beachClubs.map((h) => h.boardBasis));
    expect(boards.has("Room Only")).toBe(true);
    expect(boards.has("Half Board")).toBe(true);
  });

  it("normalizes string and number vRating values from booking.ts", () => {
    const skyline = holidays.find((h) => h.hotelId === "mco-skyline-grand");
    expect(skyline?.starRating).toBe(4);
    expect(skyline?.vRating).toBe(4.5);
    expect(skyline?.area).toBe("International Drive");
    expect(skyline?.flyingClubMiles).toBe(3400);
  });

  it("handles Unrated star rating as null", () => {
    const unrated = holidays.find((h) => h.boardBasis === "Half Board");
    expect(unrated?.starRating).toBeNull();
    expect(unrated?.vRating).toBeNull();
  });

  it("leaves imageUrl null when fixture images are missing", () => {
    const budget = holidays.find((h) => h.hotelId === "mco-budget-inn");
    expect(budget?.imageUrl).toBeNull();
    expect(budget?.facilities).toEqual([]);
  });

  it("preserves selected dates that can differ from departureDate", () => {
    const withOffset = holidays.find(
      (h) => h.selectedDate && h.departureDate && h.selectedDate !== h.departureDate
    );
    expect(withOffset).toBeDefined();
    expect(withOffset?.selectedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("keeps varied pricePerPerson values from the fixture", () => {
    const prices = holidays.map((h) => h.pricePerPerson);
    expect(new Set(prices).size).toBeGreaterThan(1);
    expect(Math.min(...prices)).toBe(799);
    expect(Math.max(...prices)).toBe(2560);
  });
});

describe("resolveHolidayImage", () => {
  it("maps dummy example.test URLs to local assets", () => {
    expect(
      resolveHolidayImage("https://images.example.test/orlando/beach-club-resort.jpg")
    ).toBe("/hotels/beach-club-resort.jpg");
  });

  it("falls back to null when images are omitted", () => {
    expect(resolveHolidayImage(null)).toBeNull();
    expect(resolveHolidayImage("")).toBeNull();
  });
});
