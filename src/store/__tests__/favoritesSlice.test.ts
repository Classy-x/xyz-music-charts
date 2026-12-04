import { beforeEach, describe, expect, it } from 'vitest';
import { makeStore } from '@/store';
import {
  clearFavorites,
  FAVORITES_STORAGE_KEY,
  hydrateFavorites,
  selectFavoriteIdSet,
  toggleFavorite,
} from '@/store/favoritesSlice';

describe('favoritesSlice', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('toggles favorites and persists them to localStorage', () => {
    const store = makeStore();

    store.dispatch(toggleFavorite('101'));
    store.dispatch(toggleFavorite('202'));
    expect(Array.from(selectFavoriteIdSet(store.getState()))).toEqual([
      '101',
      '202',
    ]);
    expect(
      JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')
    ).toEqual(['101', '202']);

    store.dispatch(toggleFavorite('101'));
    expect(Array.from(selectFavoriteIdSet(store.getState()))).toEqual(['202']);

    store.dispatch(clearFavorites());
    expect(store.getState().favorites.ids).toEqual([]);
  });

  it('hydrates safely from localStorage and ignores invalid payloads', () => {
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(['album-1', 42, 'album-2'])
    );

    const store = makeStore();
    store.dispatch(hydrateFavorites());
    expect(store.getState().favorites.hydrated).toBe(true);
    expect(store.getState().favorites.ids).toEqual(['album-1', 'album-2']);

    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '{bad-json');
    store.dispatch(hydrateFavorites());
    expect(store.getState().favorites.ids).toEqual([]);
  });
});
