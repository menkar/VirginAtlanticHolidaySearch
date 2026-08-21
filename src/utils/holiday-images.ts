/**
 * Fixture URLs use a dummy host (images.example.test) that does not resolve.
 * Map known demo filenames to local assets so cards can render in this exercise.
 * Empty / missing image data stays null so the UI can show a graceful empty state.
 */
const DEMO_HOST = "images.example.test";

const LOCAL_IMAGE_BY_FILENAME: Record<string, string> = {
  "beach-club-resort.jpg": "/hotels/beach-club-resort.jpg",
  "skyline-grand.jpg": "/hotels/skyline-grand.jpg",
  "lagoon-villas.jpg": "/hotels/lagoon-villas.jpg",
  "garden-suites.jpg": "/hotels/garden-suites.jpg",
  "beach-club-resort-half-board.jpg": "/hotels/beach-club-resort-half-board.jpg",
};

function filenameFromUrl(url: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const last = pathname.split("/").filter(Boolean).pop();
    return last ?? null;
  } catch {
    return null;
  }
}

/**
 * Return a displayable image URL, or null when the fixture has no usable image.
 */
export function resolveHolidayImage(rawUrl: string | null | undefined): string | null {
  if (!rawUrl?.trim()) return null;

  const url = rawUrl.trim();

  try {
    const parsed = new URL(url);
    if (parsed.hostname === DEMO_HOST) {
      const filename = filenameFromUrl(url);
      return filename ? LOCAL_IMAGE_BY_FILENAME[filename] ?? null : null;
    }
    return url;
  } catch {
    return null;
  }
}
