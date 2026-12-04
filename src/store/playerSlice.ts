import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Album, Track } from '@/types/album';

export interface PlayerState {
  currentAlbum: Album | null;
  currentTrack: Track | null;
  isPlaying: boolean;
  isMuted: boolean;
}

export const initialPlayerState: PlayerState = {
  currentAlbum: null,
  currentTrack: null,
  isPlaying: false,
  isMuted: false,
};

const playerSlice = createSlice({
  name: 'player',
  initialState: initialPlayerState,
  reducers: {
    playTrack(
      state,
      action: PayloadAction<{ album: Album; track: Track }>
    ) {
      const { album, track } = action.payload;
      if (state.currentTrack?.id === track.id) {
        state.isPlaying = !state.isPlaying;
        return;
      }
      state.currentAlbum = album;
      state.currentTrack = track;
      state.isPlaying = true;
    },
    setIsPlaying(state, action: PayloadAction<boolean>) {
      state.isPlaying = action.payload;
    },
    togglePlayPause(state) {
      if (state.currentTrack) {
        state.isPlaying = !state.isPlaying;
      }
    },
    toggleMute(state) {
      state.isMuted = !state.isMuted;
    },
    closePlayer(state) {
      state.currentAlbum = null;
      state.currentTrack = null;
      state.isPlaying = false;
    },
  },
});

export const {
  playTrack,
  setIsPlaying,
  togglePlayPause,
  toggleMute,
  closePlayer,
} = playerSlice.actions;

export default playerSlice.reducer;
