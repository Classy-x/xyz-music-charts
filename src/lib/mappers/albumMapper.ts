import type { Album, Track } from '@/types/album';
import type {
  RawItunesEntry,
  RawItunesFeedResponse,
  RawItunesImage,
  RawItunesLink,
  RawItunesLookupResponse,
} from '@/types/itunes';

const FALLBACK_COVER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="#18181f"/><circle cx="150" cy="150" r="64" fill="none" stroke="#3c3c4f" stroke-width="6"/><circle cx="150" cy="150" r="14" fill="#3c3c4f"/></svg>`
  );

/**
 * Replaces iTunes square artwork size segments (e.g. `170x170bb`) with a higher resolution.
 */
export function upscaleArtworkUrl(url: string, size = 600): string {
  if (!url || url.startsWith('data:')) {
    return url || FALLBACK_COVER;
  }
  return url.replace(/\/\d+x\d+bb(\.[a-z]+)$/i, `/${size}x${size}bb$1`);
}

/**
 * Selects the highest-resolution artwork URL from the entry's image array.
 */
function extractCoverUrl(images?: RawItunesImage[]): string {
  if (!images || images.length === 0) {
    return FALLBACK_COVER;
  }

  let bestImage = images[images.length - 1];
  let bestHeight = -1;

  for (const img of images) {
    const height = Number.parseInt(img.attributes?.height ?? '0', 10);
    if (!Number.isNaN(height) && height >= bestHeight && img.label) {
      bestHeight = height;
      bestImage = img;
    }
  }

  return bestImage?.label?.trim() || FALLBACK_COVER;
}

/**
 * Extracts a numeric price amount while handling "Free" and missing attributes.
 */
export function parsePriceAmount(amountStr?: string, labelStr?: string): number {
  if (labelStr && labelStr.trim().toLowerCase() === 'free') {
    return 0;
  }

  if (amountStr) {
    const parsed = Number.parseFloat(amountStr);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
  }

  if (labelStr) {
    const numeric = labelStr.replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(numeric);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
  }

  return 0;
}

function extractItunesUrl(link?: RawItunesLink | RawItunesLink[]): string | null {
  if (!link) return null;
  const links = Array.isArray(link) ? link : [link];
  const alternate = links.find((item) => item.attributes?.rel === 'alternate');
  return alternate?.attributes?.href ?? links[0]?.attributes?.href ?? null;
}

/**
 * Transforms a single raw iTunes RSS entry into a normalized `Album` domain model.
 * Returns null if essential identifying fields are missing.
 */
export function mapRawEntryToAlbum(
  entry: RawItunesEntry,
  index: number
): Album | null {
  const title = entry['im:name']?.label?.trim() || entry.title?.label?.trim();
  const id =
    entry.id?.attributes?.['im:id']?.trim() ||
    entry.id?.label?.trim() ||
    (title ? `album-${index + 1}` : '');

  if (!id || !title) {
    return null;
  }

  const coverUrl = extractCoverUrl(entry['im:image']);
  const priceLabel = entry['im:price']?.label?.trim() || 'Free';
  const priceAmount = parsePriceAmount(
    entry['im:price']?.attributes?.amount,
    priceLabel
  );
  const currency = entry['im:price']?.attributes?.currency?.trim() || 'USD';
  const trackCountRaw = Number.parseInt(
    entry['im:itemCount']?.label ?? '0',
    10
  );

  return {
    id,
    rank: index + 1,
    title,
    artist: entry['im:artist']?.label?.trim() || 'Unknown Artist',
    artistUrl: entry['im:artist']?.attributes?.href?.trim() || null,
    coverUrl,
    coverUrlLarge: upscaleArtworkUrl(coverUrl, 600),
    priceLabel,
    priceAmount,
    currency,
    genre:
      entry.category?.attributes?.label?.trim() ||
      entry.category?.attributes?.term?.trim() ||
      'Music',
    releaseDate: entry['im:releaseDate']?.label?.trim() || '',
    releaseDateLabel:
      entry['im:releaseDate']?.attributes?.label?.trim() || 'Unknown',
    trackCount: Number.isFinite(trackCountRaw) && trackCountRaw > 0 ? trackCountRaw : 0,
    itunesUrl: extractItunesUrl(entry.link),
    rights: entry.rights?.label?.trim() || null,
  };
}

/**
 * Maps an entire iTunes Top Albums RSS response into a clean list of `Album` items.
 */
export function mapItunesFeedToAlbums(
  response: RawItunesFeedResponse | null | undefined
): Album[] {
  const rawEntries = response?.feed?.entry;
  if (!rawEntries) {
    return [];
  }

  const entries = Array.isArray(rawEntries) ? rawEntries : [rawEntries];
  const albums: Album[] = [];

  for (const entry of entries) {
    const mapped = mapRawEntryToAlbum(entry, albums.length);
    if (mapped) {
      albums.push(mapped);
    }
  }

  return albums;
}

/**
 * Maps iTunes Lookup API results into sorted album tracks for audio previews.
 */
export function mapItunesLookupToTracks(
  response: RawItunesLookupResponse | null | undefined
): Track[] {
  const results = response?.results;
  if (!Array.isArray(results)) {
    return [];
  }

  return results
    .filter(
      (item) =>
        item.wrapperType === 'track' &&
        (item.kind === 'song' || !item.kind) &&
        Boolean(item.trackName)
    )
    .map((item, idx) => ({
      id: String(item.trackId ?? `track-${idx + 1}`),
      trackNumber: item.trackNumber ?? idx + 1,
      title: item.trackName?.trim() || `Track ${idx + 1}`,
      artist: item.artistName?.trim() || 'Unknown Artist',
      durationMs: item.trackTimeMillis ?? 0,
      previewUrl: item.previewUrl?.trim() || null,
      trackUrl: item.trackViewUrl?.trim() || null,
    }))
    .sort((a, b) => a.trackNumber - b.trackNumber);
}
