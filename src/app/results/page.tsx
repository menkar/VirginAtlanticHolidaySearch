import { Suspense } from "react";
import searchResults from "../../../fixtures/search-results.json";
import type { BookingResponse } from "@/types/booking";
import { normalizeHolidays } from "@/utils/holiday-normalize";
import { validateBookingResponse } from "@/utils/holiday-validate";
import { deriveFilterOptions, filterHolidays } from "@/utils/holiday-filter";
import { sortHolidays } from "@/utils/holiday-sort";
import { getSingleParam, parseHolidayFilters } from "@/utils/holiday-url";
import SearchResultsComponent from "../components/search-results/search-results.component";

type SearchParams = { [key: string]: string | string[] | undefined };

const fixtureResults = searchResults satisfies BookingResponse;

export default async function Results({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // 1) Treat fixture as an external payload → validate + normalize once (server)
  const allHolidays = normalizeHolidays(validateBookingResponse(fixtureResults));

  // 2) Derive filter options from data (not hard-coded)
  const options = deriveFilterOptions(allHolidays);

  // 3) Read filter/sort from URL so refresh/share keeps state
  const filters = parseHolidayFilters(params);

  // 4) Apply combined filters, then sort
  const visibleHolidays = sortHolidays(filterHolidays(allHolidays, filters), filters.sort);

  return (
    <Suspense fallback={<p>Loading results&hellip;</p>}>
      <SearchResultsComponent
        holidays={visibleHolidays}
        totalCount={allHolidays.length}
        options={options}
        filters={filters}
        location={getSingleParam(params.location)}
        departureDate={getSingleParam(params.departureDate)}
        duration={getSingleParam(params.duration)}
      />
    </Suspense>
  );
}
