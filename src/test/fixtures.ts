import type { FilterOptions, HolidayFilters, HolidayViewModel } from "@/types/holiday-view-model";

export const sampleHoliday: HolidayViewModel = {
  packageId: "mco-beach-club-resort__room-only__0",
  hotelId: "mco-beach-club-resort",
  hotelName: "Beach Club Resort",
  destination: "Orlando",
  area: "Lake Buena Vista",
  imageUrl: "/hotels/beach-club-resort.jpg",
  starRating: 4,
  vRating: 4,
  boardBasis: "Room Only",
  pricePerPerson: 1199,
  totalPrice: 2398,
  flyingClubMiles: 2400,
  facilities: [
    { key: "pool", label: "Pool" },
    { key: "free-wifi", label: "Free Wifi" },
  ],
  highlights: ["Close to theme parks", "Large pool area"],
  departureDate: "2026-09-14",
  selectedDate: "2026-09-14",
};

export const missingImageHoliday: HolidayViewModel = {
  ...sampleHoliday,
  packageId: "mco-budget-inn__room-only__1",
  hotelId: "mco-budget-inn",
  hotelName: "Budget Inn Orlando",
  area: "Orlando",
  imageUrl: null,
  starRating: 3,
  vRating: 3,
  facilities: [],
  highlights: ["Low-cost option"],
  pricePerPerson: 799,
  totalPrice: 1598,
  flyingClubMiles: 1600,
};

export const longNameHoliday: HolidayViewModel = {
  ...sampleHoliday,
  packageId: "mco-garden-suites__self-catering__2",
  hotelId: "mco-garden-suites",
  hotelName: "Garden Suites with an Exceptionally Long Descriptive Hotel Name",
  imageUrl: "/hotels/garden-suites.jpg",
};

export const sampleOptions: FilterOptions = {
  facilities: [
    { key: "pool", label: "Pool" },
    { key: "spa", label: "Spa" },
  ],
  starRatings: [5, 4, 3],
  minPrice: 799,
  maxPrice: 2560,
};

export const emptyFilters: HolidayFilters = {
  minPrice: null,
  maxPrice: null,
  stars: [],
  facilities: [],
  sort: "recommended",
};
