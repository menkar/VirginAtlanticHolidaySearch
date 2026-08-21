import type {
  FilterOptions,
  HolidayFilters,
  HolidayViewModel,
} from "@/types/holiday-view-model";

/** Build filter choices from the data — never hard-code facilities or stars. */
export function deriveFilterOptions(holidays: HolidayViewModel[]): FilterOptions {
  const facilityMap = new Map<string, string>();
  const starSet = new Set<number>();
  let minPrice = Number.POSITIVE_INFINITY;
  let maxPrice = Number.NEGATIVE_INFINITY;

  for (const holiday of holidays) {
    minPrice = Math.min(minPrice, holiday.pricePerPerson);
    maxPrice = Math.max(maxPrice, holiday.pricePerPerson);

    if (holiday.starRating !== null) {
      starSet.add(holiday.starRating);
    }

    for (const facility of holiday.facilities) {
      if (!facilityMap.has(facility.key)) {
        facilityMap.set(facility.key, facility.label);
      }
    }
  }

  if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice)) {
    minPrice = 0;
    maxPrice = 0;
  }

  return {
    facilities: Array.from(facilityMap.entries())
      .map(([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    starRatings: Array.from(starSet).sort((a, b) => b - a),
    minPrice: Math.floor(minPrice),
    maxPrice: Math.ceil(maxPrice),
  };
}

/**
 * Filters combine as:
 * - price within range (when set)
 * - star in selected list (OR within stars, when any selected)
 * - at least one selected facility present on the holiday (OR within facilities)
 * Price, stars, and facilities groups still combine with AND across groups.
 */
export function filterHolidays(
  holidays: HolidayViewModel[],
  filters: HolidayFilters
): HolidayViewModel[] {
  return holidays.filter((holiday) => {
    if (filters.minPrice !== null && holiday.pricePerPerson < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && holiday.pricePerPerson > filters.maxPrice) {
      return false;
    }

    if (filters.stars.length > 0) {
      if (holiday.starRating === null || !filters.stars.includes(holiday.starRating)) {
        return false;
      }
    }

    if (filters.facilities.length > 0) {
      const holidayKeys = new Set(holiday.facilities.map((f) => f.key));
      const hasAny = filters.facilities.some((key) => holidayKeys.has(key));
      if (!hasAny) return false;
    }

    return true;
  });
}
