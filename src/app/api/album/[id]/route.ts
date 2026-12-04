import { NextResponse } from 'next/server';
import { mapItunesLookupToTracks } from '@/lib/mappers/albumMapper';
import type { RawItunesLookupResponse } from '@/types/itunes';

const ITUNES_LOOKUP_BASE = 'https://itunes.apple.com/lookup';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const trimmedId = id.trim();

  if (!/^\d+$/.test(trimmedId)) {
    return NextResponse.json(
      { error: 'Invalid album identifier.' },
      { status: 400 }
    );
  }

  try {
    const upstreamUrl = `${ITUNES_LOOKUP_BASE}?id=${encodeURIComponent(
      trimmedId
    )}&entity=song`;

    const response = await fetch(upstreamUrl, {
      next: { revalidate: 3600 },
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `iTunes Lookup returned HTTP ${response.status}.` },
        { status: 502 }
      );
    }

    const raw = (await response.json()) as RawItunesLookupResponse;
    const tracks = mapItunesLookupToTracks(raw);

    return NextResponse.json(
      { tracks },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve tracklist from iTunes.' },
      { status: 502 }
    );
  }
}
