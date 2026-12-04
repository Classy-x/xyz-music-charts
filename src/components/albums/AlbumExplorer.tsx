'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import AppHeader from '@/components/layout/AppHeader';
import AlbumGrid from '@/components/albums/AlbumGrid';
import AlbumDetailModal from '@/components/albums/AlbumDetailModal';
import SkeletonGrid from '@/components/albums/SkeletonGrid';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import FilterToolbar from '@/components/filters/FilterToolbar';
import ViewTabs from '@/components/filters/ViewTabs';
import AudioPreviewBar from '@/components/player/AudioPreviewBar';
import {
  hydrateFilters,
  loadTopAlbums,
  resetFilters,
  selectAvailableGenres,
  selectFilteredAlbums,
  setSearchQuery,
  setSelectedGenre,
  setSortBy,
  setViewMode,
} from '@/store/albumsSlice';
import {
  clearFavorites,
  selectFavoriteIdSet,
  toggleFavorite,
} from '@/store/favoritesSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Album, AlbumSortOption, ViewMode } from '@/types/album';

const VALID_SORTS = new Set<AlbumSortOption>([
  'rank',
  'title-asc',
  'price-asc',
  'price-desc',
  'newest',
]);

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main<{ $hasPlayer: boolean }>`
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: ${({ $hasPlayer }) =>
    $hasPlayer ? '1.75rem 1.25rem 6.5rem' : '1.75rem 1.25rem 4rem'};
  flex: 1;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ $hasPlayer }) =>
      $hasPlayer ? '2.25rem 2rem 7rem' : '2.25rem 2rem 5rem'};
  }
`;

const HeroSection = styled.section`
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
`;

const HeroHeading = styled.h1`
  font-size: clamp(1.75rem, 3vw, 2.4rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.15;
`;

const HeroDescription = styled.p`
  margin-top: 0.35rem;
  font-size: 0.96rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  max-width: 600px;
`;

const CountBadge = styled.span`
  align-self: flex-start;
  padding: 0.4rem 0.85rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.82rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    align-self: auto;
  }
`;

export default function AlbumExplorer() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlHydratedRef = useRef(false);
  const [filterResetKey, setFilterResetKey] = useState(0);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);

  const { status, error, searchQuery, selectedGenre, sortBy, viewMode } =
    useAppSelector((state) => state.albums);
  const albums = useAppSelector(selectFilteredAlbums);
  const genres = useAppSelector(selectAvailableGenres);
  const favoriteIds = useAppSelector(selectFavoriteIdSet);
  const hasActivePlayer = useAppSelector((state) =>
    Boolean(state.player.currentTrack)
  );

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(loadTopAlbums());
    }
  }, [dispatch, status]);

  useEffect(() => {
    if (urlHydratedRef.current) return;
    urlHydratedRef.current = true;

    const q = searchParams.get('q') ?? '';
    const genre = searchParams.get('genre') ?? 'All';
    const rawSort = searchParams.get('sort') as AlbumSortOption | null;
    const rawView = searchParams.get('view') as ViewMode | null;

    dispatch(
      hydrateFilters({
        searchQuery: q,
        selectedGenre: genre,
        sortBy: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'rank',
        viewMode: rawView === 'favorites' ? 'favorites' : 'all',
      })
    );
  }, [dispatch, searchParams]);

  useEffect(() => {
    if (!urlHydratedRef.current) return;

    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedGenre !== 'All') params.set('genre', selectedGenre);
    if (sortBy !== 'rank') params.set('sort', sortBy);
    if (viewMode === 'favorites') params.set('view', 'favorites');

    const queryString = params.toString();
    const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(targetUrl, { scroll: false });
  }, [pathname, router, searchQuery, selectedGenre, sortBy, viewMode]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedGenre !== 'All' ||
    sortBy !== 'rank';

  const handleRetry = () => {
    void dispatch(loadTopAlbums());
  };

  const handleReset = () => {
    dispatch(resetFilters());
    setFilterResetKey((prev) => prev + 1);
  };

  return (
    <PageWrapper>
      <AppHeader />
      <MainContent $hasPlayer={hasActivePlayer}>
        <HeroSection>
          <div>
            <HeroHeading>Top 100 Albums</HeroHeading>
            <HeroDescription>
              Discover today&apos;s highest-charting releases across every genre
              from the US iTunes charts.
            </HeroDescription>
          </div>
          {status === 'succeeded' && (
            <CountBadge>
              Showing {albums.length}{' '}
              {albums.length === 1 ? 'album' : 'albums'}
            </CountBadge>
          )}
        </HeroSection>

        {status === 'succeeded' && (
          <FilterToolbar
            key={filterResetKey}
            searchQuery={searchQuery}
            selectedGenre={selectedGenre}
            sortBy={sortBy}
            genres={genres}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={(q) => dispatch(setSearchQuery(q))}
            onGenreChange={(g) => dispatch(setSelectedGenre(g))}
            onSortChange={(s) => dispatch(setSortBy(s))}
            onResetFilters={handleReset}
          >
            <ViewTabs
              viewMode={viewMode}
              favoritesCount={favoriteIds.size}
              onViewModeChange={(mode) => dispatch(setViewMode(mode))}
              onClearFavorites={() => dispatch(clearFavorites())}
            />
          </FilterToolbar>
        )}

        {(status === 'idle' || status === 'loading') && <SkeletonGrid />}

        {status === 'failed' && (
          <ErrorState
            message={error ?? 'Failed to fetch the Top 100 Albums feed.'}
            onRetry={handleRetry}
          />
        )}

        {status === 'succeeded' && albums.length > 0 && (
          <AlbumGrid
            albums={albums}
            favoriteIds={favoriteIds}
            onToggleFavorite={(id) => dispatch(toggleFavorite(id))}
            onSelectAlbum={(album) => setSelectedAlbum(album)}
          />
        )}

        {status === 'succeeded' && albums.length === 0 && (
          <EmptyState
            variant={viewMode === 'favorites' ? 'no-favorites' : 'no-matches'}
            onAction={() => {
              if (viewMode === 'favorites') {
                dispatch(setViewMode('all'));
              } else {
                handleReset();
              }
            }}
          />
        )}
      </MainContent>

      {selectedAlbum && (
        <AlbumDetailModal
          key={selectedAlbum.id}
          album={selectedAlbum}
          isFavorite={favoriteIds.has(selectedAlbum.id)}
          onToggleFavorite={(id) => dispatch(toggleFavorite(id))}
          onClose={() => setSelectedAlbum(null)}
        />
      )}

      <AudioPreviewBar />
    </PageWrapper>
  );
}
