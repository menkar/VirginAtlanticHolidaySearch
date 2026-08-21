"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { SortOption } from "@/types/holiday-view-model";
import { buildResultsQuery } from "@/utils/holiday-url";
import styles from "./sort-control.module.css";

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "rating-desc", label: "Rating, high to low" },
];

type SortControlProps = {
  sort: SortOption;
};

export default function SortControl({ sort }: SortControlProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <div className={styles.wrap}>
      <label className={styles.label} htmlFor="holiday-sort">
        Sort by
      </label>
      <select
        id="holiday-sort"
        className={styles.select}
        value={sort}
        onChange={(event) => {
          const nextSort = event.target.value as SortOption;
          const query = buildResultsQuery(new URLSearchParams(searchParams.toString()), {
            sort: nextSort,
          });
          router.push(query ? `/results?${query}` : "/results");
        }}
      >
        {SORT_LABELS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
