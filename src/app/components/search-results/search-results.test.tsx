import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import SearchResultsComponent from "@/app/components/search-results/search-results.component";
import {
  emptyFilters,
  missingImageHoliday,
  sampleHoliday,
  sampleOptions,
} from "@/test/fixtures";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams("location=orlando"),
}));

describe("SearchResultsComponent rendering", () => {
  it("renders a list of comparable holiday cards", () => {
    render(
      <SearchResultsComponent
        holidays={[sampleHoliday, missingImageHoliday]}
        totalCount={6}
        options={sampleOptions}
        filters={emptyFilters}
        location="orlando"
        departureDate="26-09-2026"
        duration="7"
      />
    );

    expect(screen.getByRole("heading", { name: "Search results" })).toBeInTheDocument();
    expect(screen.getByText(/2 of 6 holidays for Orlando/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Beach Club Resort" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Budget Inn Orlando" })).toBeInTheDocument();
    expect(screen.getByLabelText("Sort by")).toBeInTheDocument();
  });

  it("renders the empty state when no holidays match", () => {
    render(
      <SearchResultsComponent
        holidays={[]}
        totalCount={6}
        options={sampleOptions}
        filters={{ ...emptyFilters, minPrice: 9000 }}
        location="orlando"
      />
    );

    expect(screen.getByText("No holidays match your filters")).toBeInTheDocument();
  });
});
