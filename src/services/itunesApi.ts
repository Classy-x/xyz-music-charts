import { mapItunesFeedToAlbums } from '@/lib/mappers/albumMapper';
import type { Album, Track } from '@/types/album';
import type { RawItunesFeedResponse } from '@/types/itunes';

export const TOP_ALBUMS_FEED_URL =
  'https://itunes.apple.com/us/rss/topalbums/limit=100/json';

export async function fetchTopAlbums(signal?: AbortSignal): Promise<Album[]> {
  const response = await fetch(TOP_ALBUMS_FEED_URL, {
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load Top 100 Albums (HTTP ${response.status})`
    );
  }

  const data = (await response.json()) as RawItunesFeedResponse;
  const albums = mapItunesFeedToAlbums(data);

  if (albums.length === 0) {
    throw new Error('The iTunes Top Albums feed returned no valid albums.');
  }

  return albums;
}

export async function fetchAlbumTracks(
  albumId: string,
  signal?: AbortSignal
): Promise<Track[]> {
  const response = await fetch(
    `/api/album/${encodeURIComponent(albumId)}`,
    {
      signal,
      headers: {
        Accept: 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load album tracklist (HTTP ${response.status})`
    );
  }

  const data = (await response.json()) as { tracks?: Track[] };
  return Array.isArray(data.tracks) ? data.tracks : [];
}
