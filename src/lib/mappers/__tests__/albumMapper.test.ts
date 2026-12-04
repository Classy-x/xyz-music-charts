import { describe, expect, it } from 'vitest';
import {
  mapItunesFeedToAlbums,
  mapItunesLookupToTracks,
  parsePriceAmount,
  upscaleArtworkUrl,
} from '@/lib/mappers/albumMapper';
import type { RawItunesFeedResponse, RawItunesLookupResponse } from '@/types/itunes';

describe('albumMapper', () => {
  it('maps a standard iTunes RSS feed response into normalized Album items', () => {
    const rawResponse: RawItunesFeedResponse = {
      feed: {
        entry: [
          {
            id: {
              label: 'https://music.apple.com/us/album/midnight/12345',
              attributes: { 'im:id': '12345' },
            },
            'im:name': { label: 'Midnight Echoes' },
            'im:artist': {
              label: 'The Neon Collective',
              attributes: { href: 'https://music.apple.com/us/artist/1' },
            },
            'im:image': [
              {
                label: 'https://is1-ssl.mzstatic.com/image/thumb/55x55bb.png',
                attributes: { height: '55' },
              },
              {
                label: 'https://is1-ssl.mzstatic.com/image/thumb/170x170bb.png',
                attributes: { height: '170' },
              },
            ],
            'im:price': {
              label: '$9.99',
              attributes: { amount: '9.99', currency: 'USD' },
            },
            'im:itemCount': { label: '12' },
            'im:releaseDate': {
              label: '2026-01-15T00:00:00-07:00',
              attributes: { label: 'January 15, 2026' },
            },
            category: {
              attributes: { term: 'Electronic', label: 'Electronic' },
            },
            link: [
              {
                attributes: {
                  rel: 'alternate',
                  href: 'https://music.apple.com/us/album/midnight/12345',
                },
              },
            ],
            rights: { label: '℗ 2026 XYZ Records' },
          },
        ],
      },
    };

    const albums = mapItunesFeedToAlbums(rawResponse);

    expect(albums).toHaveLength(1);
    expect(albums[0]).toEqual({
      id: '12345',
      rank: 1,
      title: 'Midnight Echoes',
      artist: 'The Neon Collective',
      artistUrl: 'https://music.apple.com/us/artist/1',
      coverUrl: 'https://is1-ssl.mzstatic.com/image/thumb/170x170bb.png',
      coverUrlLarge: 'https://is1-ssl.mzstatic.com/image/thumb/600x600bb.png',
      priceLabel: '$9.99',
      priceAmount: 9.99,
      currency: 'USD',
      genre: 'Electronic',
      releaseDate: '2026-01-15T00:00:00-07:00',
      releaseDateLabel: 'January 15, 2026',
      trackCount: 12,
      itunesUrl: 'https://music.apple.com/us/album/midnight/12345',
      rights: '℗ 2026 XYZ Records',
    });
  });

  it('handles single-object feed.entry and skips malformed entries', () => {
    const singleEntryFeed: RawItunesFeedResponse = {
      feed: {
        entry: {
          id: { label: 'id-only', attributes: { 'im:id': '999' } },
          'im:name': { label: 'Solo Release' },
        },
      },
    };

    const albums = mapItunesFeedToAlbums(singleEntryFeed);
    expect(albums).toHaveLength(1);
    expect(albums[0]?.rank).toBe(1);
    expect(albums[0]?.artist).toBe('Unknown Artist');
    expect(albums[0]?.priceAmount).toBe(0);
    expect(albums[0]?.priceLabel).toBe('Free');

    expect(mapItunesFeedToAlbums(null)).toEqual([]);
    expect(mapItunesFeedToAlbums({ feed: { entry: [{}] } })).toEqual([]);
  });

  it('parses Free and numeric price strings accurately', () => {
    expect(parsePriceAmount(undefined, 'Free')).toBe(0);
    expect(parsePriceAmount('12.99000', '$12.99')).toBe(12.99);
    expect(parsePriceAmount(undefined, '$7.49')).toBe(7.49);
    expect(parsePriceAmount('invalid', 'N/A')).toBe(0);
  });

  it('upscales artwork URLs cleanly and preserves data URIs', () => {
    expect(
      upscaleArtworkUrl('https://cdn.example.com/170x170bb.jpg', 600)
    ).toBe('https://cdn.example.com/600x600bb.jpg');
    expect(upscaleArtworkUrl('data:image/svg+xml;utf8,<svg/>')).toBe(
      'data:image/svg+xml;utf8,<svg/>'
    );
  });

  it('maps iTunes lookup results into sorted Track objects', () => {
    const lookupResponse: RawItunesLookupResponse = {
      results: [
        { wrapperType: 'collection', collectionId: 12345 },
        {
          wrapperType: 'track',
          kind: 'song',
          trackId: 2,
          trackNumber: 2,
          trackName: 'Second Wind',
          artistName: 'Neon',
          trackTimeMillis: 210000,
          previewUrl: 'https://audio.example.com/2.m4a',
        },
        {
          wrapperType: 'track',
          kind: 'song',
          trackId: 1,
          trackNumber: 1,
          trackName: 'Intro',
          artistName: 'Neon',
          trackTimeMillis: 95000,
          previewUrl: 'https://audio.example.com/1.m4a',
        },
      ],
    };

    const tracks = mapItunesLookupToTracks(lookupResponse);
    expect(tracks).toHaveLength(2);
    expect(tracks[0]?.trackNumber).toBe(1);
    expect(tracks[0]?.title).toBe('Intro');
    expect(tracks[1]?.trackNumber).toBe(2);
    expect(tracks[1]?.previewUrl).toBe('https://audio.example.com/2.m4a');
  });
});
