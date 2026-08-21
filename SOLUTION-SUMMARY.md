# Solution summary

Short overview of how this submission meets the Virgin Atlantic front-end brief.

## Approach

1. **Fixture as API** — `fixtures/search-results.json` is the only data source (no live API).
2. **Validate → normalize → UI** — Zod checks the payload, then we map to a clean `HolidayViewModel` before render.
3. **URL is state** — filters and sort live in the query string (refresh/share safe).
4. **Pure logic** — filter, sort, and options derivation are small typed functions (easy to test).
5. **Custom UI** — CSS modules + brand tokens; no large UI kit.

```text
fixture → Zod validate → normalize → filter/sort (from URL) → cards
```

## What was built

- Holiday results cards (compare-friendly fields)
- Filters: price, facilities, star rating (combined + clear/reset)
- Sort: recommended / price ↑ / rating ↓
- Empty state when nothing matches
- Responsive, labelled controls
- Edge cases: missing images, empty facilities, casing, duplicates, long names, string/number ratings

## Image viewer

- **No third-party lightbox package** (no react-image-gallery, fancybox, etc.)
- Card thumbnails: Next.js **`next/image`** (`fill` + `sizes`)
- Zoom / full-size: custom **`ImageLightbox`** (React state + CSS modules)
- Supports zoom in/out, open full size (new tab), Esc / backdrop close
- Dummy fixture hosts mapped to local `public/hotels/*`; missing images show a placeholder

## Tests

Focused Vitest coverage for normalize, filter/sort, URL state, validation, and key UI rendering.  
Run: `npm test`

## AI use (Cursor Auto)

**Cursor Auto** was used to:

- Add and integrate unit/rendering tests
- Optimize structure (validate/normalize, card styling, image viewer)
