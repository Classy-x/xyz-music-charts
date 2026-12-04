import { combineReducers, configureStore } from '@reduxjs/toolkit';
import albumsReducer from '@/store/albumsSlice';
import favoritesReducer from '@/store/favoritesSlice';
import playerReducer from '@/store/playerSlice';

const rootReducer = combineReducers({
  albums: albumsReducer,
  favorites: favoritesReducer,
  player: playerReducer,
});

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
