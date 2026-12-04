import { createAsyncThunk, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchTopAlbums } from '@/services/itunesApi';
import type { Album, AlbumSortOption, ViewMode } from '@/types/album';

export interface AlbumsState {
  items: Album[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  searchQuery: string;
  selectedGenre: string;
  sortBy: AlbumSortOption;
  viewMode: ViewMode;
}

export const initialAlbumsState: AlbumsState = {
  items: [],
  status: 'idle',
  error: null,
  searchQuery: '',
  selectedGenre: 'All',
  sortBy: 'rank',
  viewMode: 'all',
};

export const loadTopAlbums = createAsyncThunk<Album[], void>(
  'albums/loadTopAlbums',
  async (_, { signal }) => {
    return fetchTopAlbums(signal);
  }
);

const albumsSlice = createSlice({
  name: 'albums',
  initialState: initialAlbumsState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSelectedGenre(state, action: PayloadAction<string>) {
      state.selectedGenre = action.payload || 'All';
    },
    setSortBy(state, action: PayloadAction<AlbumSortOption>) {
      state.sortBy = action.payload;
    },
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    hydrateFilters(
      state,
      action: PayloadAction<
        Partial<Pick<AlbumsState, 'searchQuery' | 'selectedGenre' | 'sortBy' | 'viewMode'>>
      >
    ) {
      if (action.payload.searchQuery !== undefined) {
        state.searchQuery = action.payload.searchQuery;
      }
      if (action.payload.selectedGenre !== undefined) {
        state.selectedGenre = action.payload.selectedGenre || 'All';
      }
      if (action.payload.sortBy !== undefined) {
        state.sortBy = action.payload.sortBy;
      }
      if (action.payload.viewMode !== undefined) {
        state.viewMode = action.payload.viewMode;
      }
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.selectedGenre = 'All';
      state.sortBy = 'rank';
      state.viewMode = 'all';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTopAlbums.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadTopAlbums.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(loadTopAlbums.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.status = 'failed';
        state.error =
          action.error.message || 'Unable to load Top 100 Albums right now.';
      });
  },
});

export const {
  setSearchQuery,
  setSelectedGenre,
  setSortBy,
  setViewMode,
  hydrateFilters,
  resetFilters,
} = albumsSlice.actions;

export default albumsSlice.reducer;

interface WithAlbumsAndFavorites {
  albums: AlbumsState;
  favorites: { ids: string[] };
}

export const selectAlbumsState = (state: WithAlbumsAndFavorites) => state.albums;
export const selectAllAlbums = (state: WithAlbumsAndFavorites) => state.albums.items;
export const selectFavoriteIds = (state: WithAlbumsAndFavorites) => state.favorites.ids;

export const selectAvailableGenres = createSelector(
  [selectAllAlbums],
  (albums): string[] => {
    const unique = new Set<string>();
    for (const album of albums) {
      if (album.genre) {
        unique.add(album.genre);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }
);

function parseTimestamp(isoDate: string): number {
  const time = Date.parse(isoDate);
  return Number.isNaN(time) ? 0 : time;
}

export const selectFilteredAlbums = createSelector(
  [selectAlbumsState, selectFavoriteIds],
  (albumsState, favoriteIds): Album[] => {
    const favoriteSet = new Set(favoriteIds);
    const normalizedQuery = albumsState.searchQuery.trim().toLowerCase();

    const filtered = albumsState.items.filter((album) => {
      if (albumsState.viewMode === 'favorites' && !favoriteSet.has(album.id)) {
        return false;
      }

      if (
        albumsState.selectedGenre !== 'All' &&
        album.genre !== albumsState.selectedGenre
      ) {
        return false;
      }

      if (normalizedQuery) {
        const matchesTitle = album.title.toLowerCase().includes(normalizedQuery);
        const matchesArtist = album.artist.toLowerCase().includes(normalizedQuery);
        const matchesGenre = album.genre.toLowerCase().includes(normalizedQuery);
        if (!matchesTitle && !matchesArtist && !matchesGenre) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered];
    switch (albumsState.sortBy) {
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.priceAmount - b.priceAmount || a.rank - b.rank);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceAmount - a.priceAmount || a.rank - b.rank);
        break;
      case 'newest':
        sorted.sort(
          (a, b) =>
            parseTimestamp(b.releaseDate) - parseTimestamp(a.releaseDate) ||
            a.rank - b.rank
        );
        break;
      case 'rank':
      default:
        sorted.sort((a, b) => a.rank - b.rank);
        break;
    }

    return sorted;
  }
);
