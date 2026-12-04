# XYZ Music — Top 100 Albums

A responsive, modern Top 100 Albums discovery application built for **XYZ Music** using **Next.js (App Router)**, **TypeScript**, **Styled Components**, **Redux Toolkit**, and **Vitest**.

> **Additional Features Documentation:** See [FEATURE.md](./FEATURE.md) for a detailed breakdown of the iTunes Lookup tracklist integration, 30-second audio preview player, URL-synced filtering, and Favorites persistence.

---

## Live Demo

* **Production URL:** *Deploy on Vercel from `main` (see [Deployment](#deployment) below)*
* **Repository:** https://github.com/Classy-x/xyz-music-charts

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) + React 19 |
| **Language** | TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) |
| **Styling** | Styled Components 6 (SSR Registry + typed `DefaultTheme` dark/light modes) |
| **State Management** | Redux Toolkit (`albumsSlice`, `favoritesSlice`, `playerSlice`) + `react-redux` |
| **Icons & Typography** | `lucide-react`, `Inter` via `next/font/google` |
| **Testing** | Vitest + React Testing Library + `@testing-library/user-event` + `jsdom` |

---

## Getting Started

### Prerequisites
* Node.js `>= 20`
* npm `>= 10`

### Setup & Local Development
```bash
git clone https://github.com/Classy-x/xyz-music-charts.git
cd xyz-music-charts
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts
```bash
npm run dev        # Start development server
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm run lint       # Run ESLint across the codebase
npm test           # Run all Vitest unit and integration tests
npm run build      # Create optimized production build
npm start          # Serve the production build locally
```

---

## Architecture & Design Decisions

### Directory Structure
```text
src/
  app/
    api/album/[id]/route.ts   # Server proxy for iTunes Lookup tracklists
    layout.tsx                # Root layout (Inter font, StyledComponentsRegistry, StoreProvider, ThemeWrapper)
    page.tsx                  # Home page with Suspense boundary for URL query sync
  components/
    albums/                   # AlbumExplorer, AlbumGrid, AlbumCard, AlbumDetailModal, SkeletonGrid
    common/                   # EmptyState, ErrorState
    filters/                  # FilterToolbar, ViewTabs
    layout/                   # AppHeader
    player/                   # AudioPreviewBar
    providers/                # StoreProvider, ThemeWrapper
  lib/
    mappers/albumMapper.ts    # Defensive iTunes RSS & Lookup normalizers
    registry.tsx              # Styled Components SSR StyleSheetManager registry
  services/itunesApi.ts       # Typed fetchTopAlbums and fetchAlbumTracks clients
  store/                      # Redux Toolkit store factory, typed hooks, and slices
  styles/                     # GlobalStyle, dark/light themes, styled.d.ts
  types/                      # Raw iTunes DTOs and clean domain interfaces
```

### Key Architectural Choices
1. **Defensive Adapter / Mapper Layer (`src/lib/mappers/albumMapper.ts`):**
   The iTunes RSS JSON feed uses XML-derived structures (`im:name.label`, `im:image[]`, `attributes['im:id']`, and occasional single-object `feed.entry` values). All raw DTOs are isolated inside `src/types/itunes.ts` and normalized into clean `Album` and `Track` domain models before reaching Redux or UI components.
2. **Styled Components SSR Registry (`src/lib/registry.tsx`):**
   Configured `compiler: { styledComponents: true }` in `next.config.ts` alongside `useServerInsertedHTML` so styles render on the server without flash of unstyled content (FOUC).
3. **Store Factory Pattern (`makeStore` in `src/store/index.ts`):**
   Creates isolated Redux store instances per client lifecycle and per integration test, avoiding cross-test state leakage while keeping memoized `createSelector` filtering fast.
4. **Next.js Route Handler Proxy (`src/app/api/album/[id]/route.ts`):**
   Proxies `https://itunes.apple.com/lookup?id={id}&entity=song` server-side to avoid browser CORS issues, validate album IDs, and cache responses (`revalidate: 3600`).

---

## Assumptions & Trade-offs

* **Client-Side Filtering over 100 Albums:** Because the chart size is capped at 100 records, filtering, searching, and sorting run synchronously in memory via memoized Redux selectors (`selectFilteredAlbums`) instead of triggering extra network requests per keystroke.
* **Client-Side Feed Fetch on Mount:** Fetching the iTunes RSS feed client-side ensures visitors always see live chart updates and enables interactive loading skeletons and error-retry recovery without redeploying.
* **Browser `localStorage` for Favorites & Theme:** Favorites and dark/light theme preferences persist locally in `localStorage` with SSR safety guards, avoiding backend authentication complexity for a public chart explorer.
* **30-Second Audio Preview Availability:** Preview playback depends on Apple's `previewUrl` metadata; tracks without a preview URL degrade gracefully with a `"No preview"` indicator.

---

## Automated Testing

The test suite (**5 test files, 16 tests**) focuses on critical logic and user journeys:
* **Data Normalization (`src/lib/mappers/__tests__/albumMapper.test.ts`):** Rank ordering, `"Free"` vs. numeric price parsing, artwork upscaling, single-entry/malformed feed handling, and track sorting.
* **State & Persistence (`src/store/__tests__/albumsSlice.test.ts`, `favoritesSlice.test.ts`):** Search/genre/sort selectors, async fetch lifecycle states, `localStorage` persistence, and invalid JSON recovery.
* **API Route (`src/app/api/album/[id]/__tests__/route.test.ts`):** ID validation (`400`), normalized track response (`200`), and upstream failure handling (`502`).
* **UI Integration (`src/components/albums/__tests__/AlbumExplorer.test.tsx`):** Loading skeletons, error retry recovery, search/genre filtering, Favorites tab & `localStorage` sync, modal tracklist loading, and launching the audio preview bar.

---

## Deployment

This project is ready for zero-config deployment on **Vercel**:
1. Import `Classy-x/xyz-music-charts` in Vercel.
2. Keep the default Next.js build settings (`npm run build`).
3. Deploy from `main`.

---

## AI Usage Summary

* **AI Tools Used:** Antigravity (Gemini) coding assistant.
* **How AI Was Used:**
  * Scaffolding initial Next.js + Styled Components SSR boilerplate and TypeScript DTO definitions.
  * Generating Styled Components layouts, Vitest/React Testing Library test cases, and initial documentation drafts.
* **Manual Engineering & Customization:**
  * Designed the feature-branch + PR workflow (`chore/project-setup` → `feat/data-layer-and-store` → `feat/album-grid-ui` → `feat/search-filter-favorites` → `feat/tracklist-audio-preview` → `test-and-docs/final-polish`).
  * Directed scope and UX decisions (dark/light theme tokens, URL query-param synchronization, server-side CORS proxy for iTunes Lookup, and HTML5 audio preview player).
  * Reviewed, verified locally in browser, and approved every PR merge into `main`.
