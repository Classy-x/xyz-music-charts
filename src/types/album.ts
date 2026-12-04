export interface Album {
  id: string;
  rank: number;
  title: string;
  artist: string;
  artistUrl: string | null;
  coverUrl: string;
  coverUrlLarge: string;
  priceLabel: string;
  priceAmount: number;
  currency: string;
  genre: string;
  releaseDate: string;
  releaseDateLabel: string;
  trackCount: number;
  itunesUrl: string | null;
  rights: string | null;
}

export interface Track {
  id: string;
  trackNumber: number;
  title: string;
  artist: string;
  durationMs: number;
  previewUrl: string | null;
  trackUrl: string | null;
}

export type AlbumSortOption =
  | 'rank'
  | 'title-asc'
  | 'price-asc'
  | 'price-desc'
  | 'newest';

export type ViewMode = 'all' | 'favorites';
