import { describe, expect, it } from 'vitest';
import { makeStore } from '@/store';
import albumsReducer, {
  initialAlbumsState,
  loadTopAlbums,
  resetFilters,
  selectAvailableGenres,
  selectFilteredAlbums,
  setSearchQuery,
  setSelectedGenre,
  setSortBy,
  setViewMode,
} from '@/store/albumsSlice';
import { toggleFavorite } from '@/store/favoritesSlice';
import type { Album } from '@/types/album';

const sampleAlbums: Album[] = [
  {
    id: 'a1',
    rank: 1,
    title: 'Neon Horizon',
    artist: 'Luna Ray',
    artistUrl: null,
    coverUrl: 'https://example.com/1.jpg',
    coverUrlLarge: 'https://example.com/1-lg.jpg',
    priceLabel: '$11.99',
    priceAmount: 11.99,
    currency: 'USD',
    genre: 'Pop',
    releaseDate: '2025-05-01T00:00:00Z',
    releaseDateLabel: 'May 1, 2025',
    trackCount: 12,
    itunesUrl: null,
    rights: null,
  },
  {
    id: 'a2',
    rank: 2,
    title: 'Analog Dreams',
    artist: 'Static Wave',
    artistUrl: null,
    coverUrl: 'https://example.com/2.jpg',
    coverUrlLarge: 'https://example.com/2-lg.jpg',
    priceLabel: '$7.99',
    priceAmount: 7.99,
    currency: 'USD',
    genre: 'Electronic',
    releaseDate: '2026-02-10T00:00:00Z',
    releaseDateLabel: 'February 10, 2026',
    trackCount: 10,
    itunesUrl: null,
    rights: null,
  },
  {
    id: 'a3',
    rank: 3,
    title: 'Acoustic Mornings',
    artist: 'Clara Vance',
    artistUrl: null,
    coverUrl: 'https://example.com/3.jpg',
    coverUrlLarge: 'https://example.com/3-lg.jpg',
    priceLabel: '$9.99',
    priceAmount: 9.99,
    currency: 'USD',
    genre: 'Folk',
    releaseDate: '2024-11-20T00:00:00Z',
    releaseDateLabel: 'November 20, 2024',
    trackCount: 8,
    itunesUrl: null,
    rights: null,
  },
];

describe('albumsSlice', () => {
  it('filters by search query, genre, and viewMode, and sorts correctly', () => {
    const store = makeStore({
      albums: {
        ...initialAlbumsState,
        items: sampleAlbums,
        status: 'succeeded',
      },
    });

    expect(selectAvailableGenres(store.getState())).toEqual([
      'Electronic',
      'Folk',
      'Pop',
    ]);

    store.dispatch(setSearchQuery('static'));
    expect(selectFilteredAlbums(store.getState()).map((a) => a.id)).toEqual(['a2']);

    store.dispatch(resetFilters());
    store.dispatch(setSelectedGenre('Pop'));
    expect(selectFilteredAlbums(store.getState()).map((a) => a.id)).toEqual(['a1']);

    store.dispatch(setSelectedGenre('All'));
    store.dispatch(setSortBy('price-asc'));
    expect(selectFilteredAlbums(store.getState()).map((a) => a.id)).toEqual([
      'a2',
      'a3',
      'a1',
    ]);

    store.dispatch(setSortBy('newest'));
    expect(selectFilteredAlbums(store.getState()).map((a) => a.id)).toEqual([
      'a2',
      'a1',
      'a3',
    ]);

    store.dispatch(toggleFavorite('a3'));
    store.dispatch(setViewMode('favorites'));
    expect(selectFilteredAlbums(store.getState()).map((a) => a.id)).toEqual(['a3']);
  });

  it('handles loadTopAlbums async lifecycle states', () => {
    let state = albumsReducer(initialAlbumsState, loadTopAlbums.pending('req-1', undefined));
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();

    state = albumsReducer(
      state,
      loadTopAlbums.fulfilled(sampleAlbums, 'req-1', undefined)
    );
    expect(state.status).toBe('succeeded');
    expect(state.items).toHaveLength(3);

    state = albumsReducer(
      state,
      loadTopAlbums.rejected(new Error('Network down'), 'req-2', undefined)
    );
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Network down');
  });
});
