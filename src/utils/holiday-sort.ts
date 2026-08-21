import type { HolidayViewModel, SortOption } from "@/types/holiday-view-model";

/**
 * Sort holidays.
 * "recommended" keeps fixture order (stable package ranking from the source).
 */
export function sortHolidays(
  holidays: HolidayViewModel[],
  sort: SortOption
): HolidayViewModel[] {
  if (sort === "recommended") {
    return holidays;
  }

  const copy = [...holidays];

  if (sort === "price-asc") {
    return copy.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
  }

  // rating-desc: rated hotels first (high → low), unrated last
  return copy.sort((a, b) => {
    if (a.starRating === null && b.starRating === null) return 0;
    if (a.starRating === null) return 1;
    if (b.starRating === null) return -1;
    return b.starRating - a.starRating;
  });
}
