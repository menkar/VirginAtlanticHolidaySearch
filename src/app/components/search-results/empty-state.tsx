"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { buildResultsQuery } from "@/utils/holiday-url";
import styles from "./empty-state.module.css";

export default function EmptyState() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <div className={styles.empty} role="status">
      <h3 className={styles.title}>No holidays match your filters</h3>
      <p className={styles.copy}>
        Try widening the price range, adjusting facilities, or clearing your filters to see
        more options.
      </p>
      <button
        type="button"
        className={styles.button}
        onClick={() => {
          const query = buildResultsQuery(new URLSearchParams(searchParams.toString()), {
            clearFilters: true,
          });
          router.push(query ? `/results?${query}` : "/results");
        }}
      >
        Clear filters
      </button>
    </div>
  );
}
