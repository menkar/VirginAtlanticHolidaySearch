"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { FilterOptions, HolidayFilters } from "@/types/holiday-view-model";
import { buildResultsQuery, hasActiveFilters } from "@/utils/holiday-url";
import styles from "./filters-panel.module.css";

type FiltersPanelProps = {
  options: FilterOptions;
  filters: HolidayFilters;
};

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function sameValues<T>(a: T[], b: T[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((item) => set.has(item));
}

function FilterBulkActions({
  groupLabel,
  allSelected,
  noneSelected,
  onSelectAll,
  onUnselectAll,
}: {
  groupLabel: string;
  allSelected: boolean;
  noneSelected: boolean;
  onSelectAll: () => void;
  onUnselectAll: () => void;
}) {
  return (
    <div className={styles.bulkActions} role="group" aria-label={`${groupLabel} selection`}>
      <button
        type="button"
        className={styles.bulkLink}
        disabled={allSelected}
        onClick={onSelectAll}
      >
        Select all
      </button>
      <span className={styles.bulkSep} aria-hidden="true">
        ·
      </span>
      <button
        type="button"
        className={styles.bulkLink}
        disabled={noneSelected}
        onClick={onUnselectAll}
      >
        Unselect all
      </button>
    </div>
  );
}

export default function FiltersPanel({ options, filters }: FiltersPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = hasActiveFilters(filters);
  const priceKey = `${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`;

  const allStarKeys = options.starRatings;
  const allFacilityKeys = options.facilities.map((facility) => facility.key);

  const allStarsSelected = sameValues(filters.stars, allStarKeys);
  const noStarsSelected = filters.stars.length === 0;
  const allFacilitiesSelected = sameValues(filters.facilities, allFacilityKeys);
  const noFacilitiesSelected = filters.facilities.length === 0;

  const updateUrl = (next: Parameters<typeof buildResultsQuery>[1]) => {
    const query = buildResultsQuery(new URLSearchParams(searchParams.toString()), next);
    router.push(query ? `/results?${query}` : "/results");
  };

  const commitPrice = (minRaw: string, maxRaw: string) => {
    updateUrl({
      minPrice: minRaw === "" ? null : Number(minRaw),
      maxPrice: maxRaw === "" ? null : Number(maxRaw),
    });
  };

  return (
    <form
      className={styles.panel}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const minRaw = (form.elements.namedItem("minPrice") as HTMLInputElement).value;
        const maxRaw = (form.elements.namedItem("maxPrice") as HTMLInputElement).value;
        commitPrice(minRaw, maxRaw);
      }}
      aria-labelledby="filters-heading"
    >
      <div className={styles.header}>
        <h2 id="filters-heading" className={styles.title}>
          Filters
        </h2>
        {active ? (
          <button
            type="button"
            className={styles.reset}
            onClick={() => updateUrl({ clearFilters: true })}
          >
            Clear all
          </button>
        ) : null}
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Price per person</legend>
        <div className={styles.priceRow} key={priceKey}>
          <label className={styles.field}>
            <span className={styles.label}>Min £</span>
            <input
              className={styles.input}
              type="number"
              name="minPrice"
              inputMode="numeric"
              min={options.minPrice}
              max={options.maxPrice}
              placeholder={String(options.minPrice)}
              defaultValue={filters.minPrice ?? ""}
              onBlur={(event) => {
                const form = event.currentTarget.form;
                if (!form) return;
                const maxRaw = (form.elements.namedItem("maxPrice") as HTMLInputElement).value;
                commitPrice(event.currentTarget.value, maxRaw);
              }}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Max £</span>
            <input
              className={styles.input}
              type="number"
              name="maxPrice"
              inputMode="numeric"
              min={options.minPrice}
              max={options.maxPrice}
              placeholder={String(options.maxPrice)}
              defaultValue={filters.maxPrice ?? ""}
              onBlur={(event) => {
                const form = event.currentTarget.form;
                if (!form) return;
                const minRaw = (form.elements.namedItem("minPrice") as HTMLInputElement).value;
                commitPrice(minRaw, event.currentTarget.value);
              }}
            />
          </label>
        </div>
        <p className={styles.hint}>
          Available from £{options.minPrice} to £{options.maxPrice}
        </p>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Star rating</legend>
        <FilterBulkActions
          groupLabel="Star rating"
          allSelected={allStarsSelected}
          noneSelected={noStarsSelected}
          onSelectAll={() => updateUrl({ stars: [...allStarKeys] })}
          onUnselectAll={() => updateUrl({ stars: [] })}
        />
        <ul className={styles.checkList}>
          {options.starRatings.map((star) => {
            const id = `star-${star}`;
            const checked = filters.stars.includes(star);
            return (
              <li key={star}>
                <label className={styles.check} htmlFor={id}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      updateUrl({
                        stars: toggleValue(filters.stars, star),
                      })
                    }
                  />
                  <span>
                    {star} star{star === 1 ? "" : "s"}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Hotel facilities</legend>
        <FilterBulkActions
          groupLabel="Hotel facilities"
          allSelected={allFacilitiesSelected}
          noneSelected={noFacilitiesSelected}
          onSelectAll={() => updateUrl({ facilities: [...allFacilityKeys] })}
          onUnselectAll={() => updateUrl({ facilities: [] })}
        />
        <ul className={styles.checkList}>
          {options.facilities.map((facility) => {
            const id = `facility-${facility.key}`;
            const checked = filters.facilities.includes(facility.key);
            return (
              <li key={facility.key}>
                <label className={styles.check} htmlFor={id}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      updateUrl({
                        facilities: toggleValue(filters.facilities, facility.key),
                      })
                    }
                  />
                  <span>{facility.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </form>
  );
}
