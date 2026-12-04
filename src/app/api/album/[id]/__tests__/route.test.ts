import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/album/[id]/route';

describe('GET /api/album/[id]', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 when album id is not numeric', async () => {
    const response = await GET(new Request('http://localhost/api/album/abc'), {
      params: Promise.resolve({ id: 'abc' }),
    });

    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: string };
    expect(body.error).toBe('Invalid album identifier.');
  });

  it('returns normalized tracks for a valid album id', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            { wrapperType: 'collection', collectionId: 123 },
            {
              wrapperType: 'track',
              kind: 'song',
              trackId: 10,
              trackNumber: 1,
              trackName: 'Opening Track',
              artistName: 'Test Artist',
              trackTimeMillis: 195000,
              previewUrl: 'https://audio.example.com/10.m4a',
            },
          ],
        }),
        { status: 200 }
      )
    );

    const response = await GET(new Request('http://localhost/api/album/123'), {
      params: Promise.resolve({ id: '123' }),
    });

    expect(response.status).toBe(200);
    const body = (await response.json()) as { tracks: Array<{ title: string }> };
    expect(body.tracks).toHaveLength(1);
    expect(body.tracks[0]?.title).toBe('Opening Track');
  });

  it('returns 502 when upstream iTunes lookup fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Bad Gateway', { status: 503 })
    );

    const response = await GET(new Request('http://localhost/api/album/123'), {
      params: Promise.resolve({ id: '123' }),
    });

    expect(response.status).toBe(502);
  });
});
