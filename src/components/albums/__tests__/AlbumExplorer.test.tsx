import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AlbumExplorer from '@/components/albums/AlbumExplorer';
import StoreProvider from '@/components/providers/StoreProvider';
import ThemeWrapper from '@/components/providers/ThemeWrapper';
import { FAVORITES_STORAGE_KEY } from '@/store/favoritesSlice';
import type { RawItunesFeedResponse } from '@/types/itunes';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/image', () => ({
  default: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & {
      fill?: boolean;
      unoptimized?: boolean;
    }
  ) => {
    const rest = { ...props };
    delete rest.fill;
    delete rest.unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={rest.alt ?? ''} {...rest} />;
  },
}));

const mockFeedResponse: RawItunesFeedResponse = {
  feed: {
    entry: [
      {
        id: { label: '101', attributes: { 'im:id': '101' } },
        'im:name': { label: 'Solaris Drift' },
        'im:artist': { label: 'Aria Pulse' },
        'im:image': [
          {
            label: 'https://is1-ssl.mzstatic.com/image/thumb/170x170bb.png',
            attributes: { height: '170' },
          },
        ],
        'im:price': {
          label: '$9.99',
          attributes: { amount: '9.99', currency: 'USD' },
        },
        'im:itemCount': { label: '10' },
        'im:releaseDate': {
          label: '2026-03-01T00:00:00Z',
          attributes: { label: 'March 1, 2026' },
        },
        category: { attributes: { label: 'Electronic', term: 'Electronic' } },
      },
      {
        id: { label: '202', attributes: { 'im:id': '202' } },
        'im:name': { label: 'Midnight Letters' },
        'im:artist': { label: 'Julian Thorne' },
        'im:image': [
          {
            label: 'https://is1-ssl.mzstatic.com/image/thumb/170x170bb.png',
            attributes: { height: '170' },
          },
        ],
        'im:price': {
          label: '$12.99',
          attributes: { amount: '12.99', currency: 'USD' },
        },
        'im:itemCount': { label: '14' },
        'im:releaseDate': {
          label: '2025-11-12T00:00:00Z',
          attributes: { label: 'November 12, 2025' },
        },
        category: { attributes: { label: 'Pop', term: 'Pop' } },
      },
    ],
  },
};

function renderExplorer() {
  return render(
    <StoreProvider>
      <ThemeWrapper>
        <AlbumExplorer />
      </ThemeWrapper>
    </StoreProvider>
  );
}

describe('AlbumExplorer integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    replaceMock.mockClear();
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders skeleton loader then albums, and supports search, genre filter, and reset', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockFeedResponse), { status: 200 })
    );

    const user = userEvent.setup();
    renderExplorer();

    expect(screen.getByLabelText('Loading albums')).toBeInTheDocument();

    expect(await screen.findByText('Solaris Drift')).toBeInTheDocument();
    expect(screen.getByText('Midnight Letters')).toBeInTheDocument();
    expect(screen.getByText('Showing 2 albums')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pop' }));
    expect(screen.queryByText('Solaris Drift')).not.toBeInTheDocument();
    expect(screen.getByText('Midnight Letters')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search albums, artists, or genres');
    await user.type(searchInput, 'nonexistent');

    expect(
      await screen.findByText('No matching albums found')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(screen.getByText('Solaris Drift')).toBeInTheDocument();
    expect(screen.getByText('Midnight Letters')).toBeInTheDocument();
  });

  it('recovers from an API error when clicking Try Again', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('Server Error', { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockFeedResponse), { status: 200 })
      );

    const user = userEvent.setup();
    renderExplorer();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to Load Charts'
    );

    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Solaris Drift')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('toggles favorites, persists to localStorage, and filters Favorites tab', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockFeedResponse), { status: 200 })
    );

    const user = userEvent.setup();
    renderExplorer();

    await screen.findByText('Solaris Drift');

    await user.click(
      screen.getByRole('button', { name: 'Add Solaris Drift to favorites' })
    );

    expect(
      JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')
    ).toEqual(['101']);

    await user.click(screen.getByRole('tab', { name: /Favorites/i }));
    expect(screen.getByText('Solaris Drift')).toBeInTheDocument();
    expect(screen.queryByText('Midnight Letters')).not.toBeInTheDocument();
  });

  it('opens AlbumDetailModal, loads tracklist, and launches AudioPreviewBar', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/album/101')) {
        return new Response(
          JSON.stringify({
            tracks: [
              {
                id: 't-1',
                trackNumber: 1,
                title: 'First Light',
                artist: 'Aria Pulse',
                durationMs: 185000,
                previewUrl: 'https://audio.example.com/first-light.m4a',
                trackUrl: null,
              },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify(mockFeedResponse), { status: 200 });
    });

    const user = userEvent.setup();
    renderExplorer();

    await screen.findByText('Solaris Drift');

    await user.click(
      screen.getByRole('button', {
        name: 'View tracklist and previews for Solaris Drift',
      })
    );

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(await screen.findByText('First Light')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Play preview of First Light' })
    );

    const player = await screen.findByLabelText('Audio preview player');
    expect(player).toHaveTextContent('First Light');
    expect(player).toHaveTextContent('Aria Pulse');

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Pause preview' })
      ).toBeInTheDocument();
    });
  });
});
