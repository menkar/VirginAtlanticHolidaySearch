import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HolidayCard, {
  isNameOverflowing,
} from "@/app/components/search-results/holiday-card";
import {
  longNameHoliday,
  missingImageHoliday,
  sampleHoliday,
} from "@/test/fixtures";

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
    className,
  }: {
    alt: string;
    src: string;
    fill?: boolean;
    sizes?: string;
    className?: string;
    onError?: () => void;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} className={className} data-testid="holiday-image" />
  ),
}));

describe("HolidayCard rendering", () => {
  it("renders comparable holiday details", () => {
    render(<HolidayCard holiday={sampleHoliday} durationNights="7" />);

    expect(screen.getByRole("heading", { name: "Beach Club Resort" })).toBeInTheDocument();
    expect(screen.getByText(/Orlando/)).toBeInTheDocument();
    expect(screen.getByText(/Lake Buena Vista/)).toBeInTheDocument();
    expect(screen.getByText(/Room Only/)).toBeInTheDocument();
    expect(screen.getByText("7 nights")).toBeInTheDocument();
    expect(screen.getByText("Pool")).toBeInTheDocument();
    expect(screen.getByText(/£1,199/)).toBeInTheDocument();
    expect(screen.getByText(/Total £2,398/)).toBeInTheDocument();
    expect(screen.getByText(/2,400/)).toBeInTheDocument();
    expect(screen.getByText(/Flying Club miles/)).toBeInTheDocument();
    expect(screen.getByAltText("Beach Club Resort in Orlando")).toBeInTheDocument();
  });

  it("shows a graceful empty state when the image is missing", () => {
    render(<HolidayCard holiday={missingImageHoliday} durationNights="7" />);

    expect(screen.getByLabelText("No image available")).toBeInTheDocument();
    expect(screen.getByText("Facilities not listed")).toBeInTheDocument();
  });

  it("keeps the full hotel name available for responsive CSS ellipsis", () => {
    render(<HolidayCard holiday={longNameHoliday} />);
    expect(screen.getByText(longNameHoliday.hotelName)).toBeInTheDocument();
  });

  it("detects overflow for tooltip eligibility", () => {
    const overflowing = document.createElement("span");
    Object.defineProperty(overflowing, "scrollWidth", { value: 240 });
    Object.defineProperty(overflowing, "clientWidth", { value: 120 });
    expect(isNameOverflowing(overflowing)).toBe(true);

    const fits = document.createElement("span");
    Object.defineProperty(fits, "scrollWidth", { value: 100 });
    Object.defineProperty(fits, "clientWidth", { value: 100 });
    expect(isNameOverflowing(fits)).toBe(false);
  });

  it("does not show a full-name tooltip for short hotel names", () => {
    render(<HolidayCard holiday={sampleHoliday} />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.queryByRole("button", { name: /Show full hotel name/ })).toBeNull();
  });

  it("opens the lightbox when the image is activated", async () => {
    const user = userEvent.setup();
    render(<HolidayCard holiday={sampleHoliday} />);

    await user.click(
      screen.getByRole("button", { name: "View larger image of Beach Club Resort" })
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open full size" })).toHaveAttribute(
      "href",
      "/hotels/beach-club-resort.jpg"
    );
  });
});
