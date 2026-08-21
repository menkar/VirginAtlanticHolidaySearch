import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EmptyState from "@/app/components/search-results/empty-state";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () =>
    new URLSearchParams("location=orlando&minPrice=900&stars=5&facilities=spa"),
}));

describe("EmptyState rendering", () => {
  it("explains no matches and clears filters via the URL", async () => {
    const user = userEvent.setup();
    render(<EmptyState />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "No holidays match your filters"
    );

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(push).toHaveBeenCalledWith(
      expect.stringMatching(/^\/results\?location=orlando/)
    );
    expect(push).toHaveBeenCalledWith(expect.not.stringContaining("minPrice="));
    expect(push).toHaveBeenCalledWith(expect.not.stringContaining("stars="));
  });
});
