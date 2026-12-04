# Additional Features — XYZ Music Top 100 Explorer

To enhance the core Top 100 Albums experience, this application goes beyond a static chart listing by adding **a second public API integration**, **an interactive 30-second audio preview player**, **URL-synced multi-faceted discovery**, and **persisted Favorites**.

---

## 1. Live Tracklist & 30-Second Audio Preview Player *(2nd Public API Integration)*

### User Value
The iTunes Top 100 RSS feed (`topalbums/limit=100/json`) only returns album-level metadata (title, artist, artwork, genre, price). To make XYZ Music feel like a real music storefront, users can click any album card to inspect its **complete tracklist** and **listen to 30-second audio previews** without leaving the page.

### Architecture & Data Flow
```text
AlbumCard ("Tracks")
  └─> Opens AlbumDetailModal
        └─> GET /api/album/[id]  (Next.js Route Handler)
              └─> Fetches https://itunes.apple.com/lookup?id={id}&entity=song
              └─> Normalizes tracks via mapItunesLookupToTracks()
              └─> Returns { tracks } (cached with revalidate: 3600)
        └─> User clicks Play on a track
              └─> Dispatches playTrack({ album, track }) to Redux playerSlice
                    └─> AudioPreviewBar syncs HTML5 <audio> element
```

### Key Implementation Details
* **Server-Side CORS Proxy (`src/app/api/album/[id]/route.ts`):** Proxies requests to Apple's iTunes Lookup API on the server so the browser never runs into CORS restrictions, validates numeric album IDs (`400` on invalid input), and caches responses (`s-maxage=3600`).
* **Request Cancellation (`src/components/albums/AlbumDetailModal.tsx`):** Uses an `AbortController` inside `useEffect` so rapidly opening, switching, or closing modals never triggers stale state updates.
* **Persistent Mini-Player (`src/components/player/AudioPreviewBar.tsx`):** Uses a native HTML5 `<audio>` element controlled by Redux (`src/store/playerSlice.ts`), supporting play/pause, interactive progress scrubbing (`0:00`–`0:30`), mute/unmute, and dismissal.
* **Edge Cases Handled:**
  * Tracks missing a `previewUrl` display `"No preview"` with a disabled play button.
  * Browser autoplay promise rejections (`audio.play().catch(...)`) safely reset playback state instead of throwing unhandled rejections.
  * `ESC` key and backdrop click close the modal while restoring body scroll.
  * Main page content dynamically adds bottom padding (`$hasPlayer`) when the sticky player is visible so bottom album cards are never obscured.

---

## 2. URL-Synced Search, Genre Filtering & Sorting

* **Debounced Search (`250ms`):** Filters across album title, artist name, and genre in `src/components/filters/FilterToolbar.tsx`.
* **Dynamic Genre Pills:** Automatically derives sorted unique genres from the live Top 100 dataset via `selectAvailableGenres`.
* **Sorting Modes:** Chart Rank (`#1–100`), Title (`A–Z`), Price (`Low to High` / `High to Low`), and Newest Releases.
* **Shareable URL State:** Syncs `?q=...&genre=...&sort=...&view=...` via Next.js `useSearchParams()` (wrapped in a `<Suspense>` boundary in `src/app/page.tsx`) so filtered views persist across page refreshes and can be shared.

---

## 3. Persisted Favorites Shortlist & Dark/Light Theme

* **Favorites (`src/store/favoritesSlice.ts`):** Users can bookmark/unbookmark albums from any `AlbumCard` or inside `AlbumDetailModal`. Selections persist in `localStorage` (`xyz-music-favorites`) with SSR guards (`typeof window !== 'undefined'`) and invalid-JSON fallback handling.
* **Segmented View Tabs (`src/components/filters/ViewTabs.tsx`):** Switch cleanly between **All** and **Favorites (`count`)**, with a one-click **Clear** action and tailored `EmptyState` guidance.
* **Dark & Light Themes (`src/components/providers/ThemeWrapper.tsx`):** Built with Styled Components `ThemeProvider` and `useSyncExternalStore` so theme preferences persist across sessions without React hydration mismatches.
