import type { HolidayFilters, SortOption } from "@/types/holiday-view-model";

export type SearchParams = { [key: string]: string | string[] | undefined };

const SORT_OPTIONS: SortOption[] = ["recommended", "price-asc", "rating-desc"];

export function getSingleParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseNumber(value: string | undefined): number | null {
  if (value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseStars(value: string | undefined): number[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isFinite(n));
}

function parseFacilities(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

function parseSort(value: string | undefined): SortOption {
  if (value && SORT_OPTIONS.includes(value as SortOption)) {
    return value as SortOption;
  }
  return "recommended";
}

/** Read filter + sort state from the results URL. */
export function parseHolidayFilters(searchParams: SearchParams): HolidayFilters {
  return {
    minPrice: parseNumber(getSingleParam(searchParams.minPrice)),
    maxPrice: parseNumber(getSingleParam(searchParams.maxPrice)),
    stars: parseStars(getSingleParam(searchParams.stars)),
    facilities: parseFacilities(getSingleParam(searchParams.facilities)),
    sort: parseSort(getSingleParam(searchParams.sort)),
  };
}

export function hasActiveFilters(filters: HolidayFilters): boolean {
  return (
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.stars.length > 0 ||
    filters.facilities.length > 0
  );
}

/**
 * Build a new query string from current params + filter updates.
 * Preserves booking context (location, date, duration, etc.).
 */
export function buildResultsQuery(
  current: URLSearchParams,
  next: Partial<HolidayFilters> & { clearFilters?: boolean }
): string {
  const params = new URLSearchParams(current.toString());

  const sort = next.sort ?? parseSort(params.get("sort") ?? undefined);
  if (sort === "recommended") {
    params.delete("sort");
  } else {
    params.set("sort", sort);
  }

  if (next.clearFilters) {
    params.delete("minPrice");
    params.delete("maxPrice");
    params.delete("stars");
    params.delete("facilities");
    return params.toString();
  }

  const minPrice =
    next.minPrice !== undefined
      ? next.minPrice
      : parseNumber(params.get("minPrice") ?? undefined);
  const maxPrice =
    next.maxPrice !== undefined
      ? next.maxPrice
      : parseNumber(params.get("maxPrice") ?? undefined);
  const stars =
    next.stars !== undefined
      ? next.stars
      : parseStars(params.get("stars") ?? undefined);
  const facilities =
    next.facilities !== undefined
      ? next.facilities
      : parseFacilities(params.get("facilities") ?? undefined);

  if (minPrice === null) params.delete("minPrice");
  else params.set("minPrice", String(minPrice));

  if (maxPrice === null) params.delete("maxPrice");
  else params.set("maxPrice", String(maxPrice));

  if (stars.length === 0) params.delete("stars");
  else params.set("stars", stars.join(","));

  if (facilities.length === 0) params.delete("facilities");
  else params.set("facilities", facilities.join(","));

  return params.toString();
}
