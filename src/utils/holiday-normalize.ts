import type { BookingResponse, Holiday } from "@/types/booking";
import type { FacilityOption, HolidayViewModel } from "@/types/holiday-view-model";
import { resolveHolidayImage } from "@/utils/holiday-images";

/** Stable key for comparing facility names that differ only by casing/spacing. */
export function toFacilityKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

/** Prefer Title Case display labels when merging duplicates. */
function toFacilityLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Fixture ratings arrive as number | string | "Unrated".
 * Returns a number for filter/sort, or null when unrated/invalid.
 */
export function parseRating(value: number | string | undefined | null): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "unrated" || normalized === "n/a") {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeFacilities(raw: string[] | undefined): FacilityOption[] {
  const byKey = new Map<string, FacilityOption>();

  for (const item of raw ?? []) {
    if (typeof item !== "string" || !item.trim()) continue;
    const key = toFacilityKey(item);
    if (!byKey.has(key)) {
      byKey.set(key, { key, label: toFacilityLabel(item) });
    }
  }

  return Array.from(byKey.values());
}

function getImageUrl(holiday: Holiday): string | null {
  const url = holiday.hotel?.content?.images?.[0]?.RESULTS_CAROUSEL?.url;
  const raw = typeof url === "string" && url.trim() ? url.trim() : null;
  return resolveHolidayImage(raw);
}

function toViewModel(holiday: Holiday, index: number): HolidayViewModel {
  const content = holiday.hotel.content;
  const boardBasis = holiday.hotel.boardBasis || "Board basis TBC";
  const hotelId = holiday.hotel.id || `hotel-${index}`;

  return {
    packageId: `${hotelId}__${toFacilityKey(boardBasis)}__${index}`,
    hotelId,
    hotelName: content.name || holiday.hotel.name || "Hotel name unavailable",
    destination: content.parentLocation || content.hotelLocation?.[0] || "Destination TBC",
    area: content.hotelLocation?.[0] ?? null,
    imageUrl: getImageUrl(holiday),
    starRating: parseRating(content.starRating),
    vRating: parseRating(content.vRating),
    boardBasis,
    pricePerPerson: holiday.pricePerPerson,
    totalPrice: holiday.totalPrice,
    flyingClubMiles:
      typeof holiday.flyingClubMiles === "number" && Number.isFinite(holiday.flyingClubMiles)
        ? holiday.flyingClubMiles
        : 0,
    facilities: normalizeFacilities(content.hotelFacilities),
    highlights: (content.atAGlance ?? []).filter(Boolean).slice(0, 3),
    departureDate: holiday.departureDate,
    selectedDate: holiday.selectedDate,
  };
}

/** Map imperfect fixture data into a stable view model before UI/filter use. */
export function normalizeHolidays(response: BookingResponse): HolidayViewModel[] {
  return (response.holidays ?? []).map(toViewModel);
}
