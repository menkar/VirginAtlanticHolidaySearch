import { describe, expect, it } from "vitest";
import searchResults from "../../fixtures/search-results.json";
import { validateBookingResponse, isUsableHoliday } from "@/utils/holiday-validate";

describe("validateBookingResponse (Zod service boundary)", () => {
  it("accepts the real fixture without changing it", () => {
    const validated = validateBookingResponse(searchResults);
    expect(validated.holidays).toHaveLength(searchResults.holidays.length);
  });

  it("keeps usable holidays and drops incomplete rows", () => {
    const validated = validateBookingResponse({
      holidays: [
        searchResults.holidays[0],
        { pricePerPerson: "bad" },
        null,
        { totalPrice: 10 },
      ],
    });

    expect(validated.holidays).toHaveLength(1);
    expect(isUsableHoliday(validated.holidays[0])).toBe(true);
  });

  it("returns an empty list for a completely invalid payload", () => {
    expect(validateBookingResponse(null)).toEqual({ holidays: [] });
    expect(validateBookingResponse({})).toEqual({ holidays: [] });
  });
});
