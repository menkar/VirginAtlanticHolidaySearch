"use client";

import { useState } from "react";
import type {
  FilterOptions,
  HolidayFilters,
  HolidayViewModel,
} from "@/types/holiday-view-model";
import { hasActiveFilters } from "@/utils/holiday-url";
import FiltersPanel from "./filters-panel";
import SortControl from "./sort-control";
import HolidayCard from "./holiday-card";
import EmptyState from "./empty-state";
import styles from "./search-results.module.css";

type SearchResultsProps = {
  holidays: HolidayViewModel[];
  totalCount: number;
  options: FilterOptions;
  filters: HolidayFilters;
  location?: string;
  departureDate?: string;
  duration?: string;
};

function formatLocation(location?: string): string | undefined {
  if (!location) return undefined;
  return location
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function SearchResultsComponent({
  holidays,
  totalCount,
  options,
  filters,
  location,
  departureDate,
  duration,
}: SearchResultsProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const active = hasActiveFilters(filters);
  const prettyLocation = formatLocation(location);

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.heading}>Search results</h1>
        <p className={styles.summary}>
          {holidays.length} of {totalCount} holiday
          {totalCount === 1 ? "" : "s"}
          {prettyLocation ? ` for ${prettyLocation}` : ""}
          {departureDate ? ` departing ${departureDate}` : ""}
          {active ? " (filtered)" : ""}
        </p>
      </header>

      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.filtersToggle}
          aria-expanded={filtersOpen}
          aria-controls="results-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? "Hide filters" : "Show filters"}
          {active ? " · applied" : ""}
        </button>
        <SortControl sort={filters.sort} />
      </div>

      <div className={styles.layout}>
        <aside
          id="results-filters"
          className={`${styles.sidebar} ${filtersOpen ? styles.sidebarOpen : ""}`}
        >
          <FiltersPanel options={options} filters={filters} />
        </aside>

        <section className={styles.results} aria-live="polite">
          {holidays.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className={styles.list}>
              {holidays.map((holiday) => (
                <li key={holiday.packageId}>
                  <HolidayCard holiday={holiday} durationNights={duration} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
