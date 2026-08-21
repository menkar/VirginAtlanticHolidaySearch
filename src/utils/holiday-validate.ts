import { z } from "zod";
import type { BookingResponse } from "@/types/booking";

/**
 * Zod schema at the fixture / "API" boundary.
 * Accepts imperfect external shapes from search-results.json (typed by booking.ts)
 * without mutating those source files. Invalid rows are dropped before normalize.
 */

const ratingSchema = z.union([z.number(), z.string()]);

const hotelImageSchema = z
  .object({
    RESULTS_CAROUSEL: z
      .object({
        url: z.string().optional(),
      })
      .partial()
      .optional(),
  })
  .passthrough();

const hotelContentSchema = z
  .object({
    name: z.string().optional().default(""),
    vRating: ratingSchema.optional(),
    hotelDescription: z.string().optional().default(""),
    atAGlance: z.array(z.string()).optional().default([]),
    parentLocation: z.string().optional().default(""),
    images: z.array(hotelImageSchema).optional().default([]),
    holidayType: z.array(z.string()).optional().default([]),
    boardBasis: z.array(z.string()).optional().default([]),
    hotelLocation: z.array(z.string()).optional().default([]),
    accommodationType: z.array(z.string()).optional().default([]),
    hotelFacilities: z.array(z.string()).optional().default([]),
    starRating: ratingSchema.optional(),
    propertyType: z.string().optional().default(""),
  })
  .passthrough();

const holidaySchema = z
  .object({
    totalPrice: z.number().finite(),
    pricePerPerson: z.number().finite(),
    flyingClubMiles: z.number().finite().optional().default(0),
    virginPoints: z.number().finite().optional().default(0),
    tierPoints: z.number().finite().optional().default(0),
    departureDate: z.string().optional().default(""),
    selectedDate: z.string().optional().default(""),
    hotel: z.object({
      id: z.string().optional().default(""),
      name: z.string().optional().default(""),
      boardBasis: z.string().optional().default(""),
      content: hotelContentSchema,
    }),
  })
  .passthrough();

const bookingResponseSchema = z.object({
  holidays: z.array(z.unknown()).default([]),
});

/** True when a single holiday payload can be safely normalized. */
export function isUsableHoliday(holiday: unknown): boolean {
  return holidaySchema.safeParse(holiday).success;
}

/**
 * Validate imperfect external booking data at the service boundary.
 * Returns a BookingResponse-compatible object for normalizeHolidays().
 */
export function validateBookingResponse(input: unknown): BookingResponse {
  const envelope = bookingResponseSchema.safeParse(input);
  if (!envelope.success) {
    return { holidays: [] };
  }

  const holidays = envelope.data.holidays.flatMap((row) => {
    const parsed = holidaySchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });

  return { holidays } as BookingResponse;
}
