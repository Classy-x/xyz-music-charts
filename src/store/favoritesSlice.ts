import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

export const FAVORITES_STORAGE_KEY = 'xyz-music-favorites';

export interface FavoritesState {
  ids: string[];
  hydrated: boolean;
}

export const initialFavoritesState: FavoritesState = {
  ids: [],
  hydrated: false,
};

export function loadSavedFavoriteIds(): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function persistFavoriteIds(ids: string[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: initialFavoritesState,
  reducers: {
    hydrateFavorites(state) {
      state.ids = loadSavedFavoriteIds();
      state.hydrated = true;
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const albumId = action.payload;
      const existingIndex = state.ids.indexOf(albumId);
      if (existingIndex >= 0) {
        state.ids.splice(existingIndex, 1);
      } else {
        state.ids.push(albumId);
      }
      persistFavoriteIds(state.ids);
    },
    clearFavorites(state) {
      state.ids = [];
      persistFavoriteIds(state.ids);
    },
  },
});

export const { hydrateFavorites, toggleFavorite, clearFavorites } =
  favoritesSlice.actions;

export default favoritesSlice.reducer;

export const selectFavoriteIdList = (state: { favorites: FavoritesState }) =>
  state.favorites.ids;

export const selectFavoriteIdSet = createSelector(
  [selectFavoriteIdList],
  (ids) => new Set(ids)
);
