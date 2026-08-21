import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FiltersPanel from "@/app/components/search-results/filters-panel";
import { emptyFilters, sampleOptions } from "@/test/fixtures";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams("location=orlando&departureDate=26-09-2026"),
}));

describe("FiltersPanel rendering", () => {
  it("renders accessible labelled filter controls derived from options", () => {
    render(<FiltersPanel options={sampleOptions} filters={emptyFilters} />);

    expect(screen.getByRole("heading", { name: "Filters" })).toBeInTheDocument();
    expect(screen.getByLabelText("Min £")).toBeInTheDocument();
    expect(screen.getByLabelText("Max £")).toBeInTheDocument();
    expect(screen.getByLabelText("5 stars")).toBeInTheDocument();
    expect(screen.getByLabelText("Pool")).toBeInTheDocument();
    expect(screen.getByLabelText("Spa")).toBeInTheDocument();
  });

  it("writes combined filter choices into the URL", async () => {
    const user = userEvent.setup();
    push.mockClear();
    render(<FiltersPanel options={sampleOptions} filters={emptyFilters} />);

    await user.click(screen.getByRole("checkbox", { name: "4 stars" }));
    expect(push).toHaveBeenCalledWith(expect.stringContaining("stars=4"));

    await user.click(screen.getByRole("checkbox", { name: "Pool" }));
    expect(push).toHaveBeenCalledWith(expect.stringContaining("facilities=pool"));
  });
});
