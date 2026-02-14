## Star Wars Characters Directory

An opinionated directory experience that showcases characters from [SWAPI](https://swapi.py4e.com) with rich filtering, multi-field sorting, cached nested-resources, and inline note taking. The project demonstrates production-style state management, UI composition, and data orchestration.

---

## Tech Stack

- **Next.js 16 (App Router)** + TypeScript
- **Redux Toolkit** for global state and caching
- **Axios** for HTTP requests and batching
- **Material UI + Tailwind tokens** for layout + interaction polish
- **date-fns & clsx** for formatting helpers

---

## Getting Started

```bash
npm install
npm run dev
# visit http://localhost:3000
```

### Linting & type safety

```bash
npm run lint
```

---

## Architecture Notes

| Layer | Description |
| --- | --- |
| `src/state/directorySlice.ts` | Owns pagination, filters, selection, card expansion, and optimistic counts for the current page. Async thunk `fetchCharactersPage` orchestrates list fetches and derives pagination metadata. |
| `src/state/resourceCacheSlice.ts` | URL-keyed cache for nested resources (homeworlds, films, vehicles, starships, species). Uses `Promise.allSettled` batches and marks entries as `loading`/`failed` to support field-level skeletons. |
| `src/features/directory` | Feature module composed of toolbar, list/card renderers, filter drawer, and pagination footer. Components pull from typed hooks and stay stateless. |
| `src/services/swapiClient.ts` | Centralized SWAPI client plus URL helpers so pages remain agnostic of endpoint structure. |
| `src/utils` | Formatting + multi-field sorting utilities so reducers remain lean. |

Key behaviors:

- **Nested fetch orchestration**: every character response primes the resource cache with the union of related URLs, preventing duplicate network trips when cards expand.
- **Field-level loading**: homeworld/species badges and expanded lists read cache entry status to show skeletons or failure copy per field.
- **Optimistic UI**: counts for films, vehicles, and starships come from the base payload immediately, while human-readable titles hydrate asynchronously.
- **Debounced search + multi-sort**: toolbar search waits 500 ms before kicking off a new API call; sort popover supports stacking multiple fields with custom direction/order.
- **Persistent notes/tags**: Redux keeps per-character notes, tags, and saved-state indicators so both card and table layouts stay in sync.

---

## Assignment Checklist

- [x] Card/List view toggle with shared selection + bulk controls
- [x] Debounced search, filter drawer, and multi-field sorting UI
- [x] Expandable cards with tags, notes, "Add to List" CTA, and saved indicator
- [x] Pagination driven by SWAPI `next/previous` links with range display
- [x] Export current selection to CSV
- [x] Error, loading, and retry-friendly states using Material UI feedback components

---

## Next Steps / Ideas

1. Persist notes/tags to localStorage or a backend service.
2. Add unit tests around the slices (sorting, pagination math, cache merging).
3. Implement virtual scrolling when requesting the full catalog to support global sorting beyond a single page.

---

## License

This repository is provided solely for the Frontend assignment review. No license is granted for production use.
