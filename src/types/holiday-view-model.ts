/** Clean app model used by UI, filters, and sort — separate from raw fixture types. */

export type FacilityOption = {
  key: string;
  label: string;
};

export type HolidayViewModel = {
  /** Unique package key (same hotel can appear with different board bases). */
  packageId: string;
  hotelId: string;
  hotelName: string;
  destination: string;
  /** More specific area from hotelLocation when available. */
  area: string | null;
  imageUrl: string | null;
  /** Normalized hotel.content.starRating (number | string | Unrated). */
  starRating: number | null;
  /** Normalized hotel.content.vRating (number | string | Unrated). */
  vRating: number | null;
  boardBasis: string;
  pricePerPerson: number;
  totalPrice: number;
  flyingClubMiles: number;
  facilities: FacilityOption[];
  highlights: string[];
  departureDate: string;
  selectedDate: string;
};

export type FilterOptions = {
  facilities: FacilityOption[];
  starRatings: number[];
  minPrice: number;
  maxPrice: number;
};

export type SortOption = "recommended" | "price-asc" | "rating-desc";

export type HolidayFilters = {
  minPrice: number | null;
  maxPrice: number | null;
  stars: number[];
  facilities: string[];
  sort: SortOption;
};
