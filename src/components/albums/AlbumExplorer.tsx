'use client';

import React, { useEffect } from 'react';
import styled from 'styled-components';
import AppHeader from '@/components/layout/AppHeader';
import AlbumGrid from '@/components/albums/AlbumGrid';
import SkeletonGrid from '@/components/albums/SkeletonGrid';
import ErrorState from '@/components/common/ErrorState';
import { loadTopAlbums, selectFilteredAlbums } from '@/store/albumsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main`
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 1.75rem 1.25rem 4rem;
  flex: 1;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 2.25rem 2rem 5rem;
  }
`;

const HeroSection = styled.section`
  margin-bottom: 1.75rem;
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
  const status = useAppSelector((state) => state.albums.status);
  const error = useAppSelector((state) => state.albums.error);
  const albums = useAppSelector(selectFilteredAlbums);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(loadTopAlbums());
    }
  }, [dispatch, status]);

  const handleRetry = () => {
    void dispatch(loadTopAlbums());
  };

  return (
    <PageWrapper>
      <AppHeader />
      <MainContent>
        <HeroSection>
          <div>
            <HeroHeading>Top 100 Albums</HeroHeading>
            <HeroDescription>
              Discover today&apos;s highest-charting releases across every genre
              from the US iTunes charts.
            </HeroDescription>
          </div>
          {status === 'succeeded' && (
            <CountBadge>Showing {albums.length} albums</CountBadge>
          )}
        </HeroSection>

        {(status === 'idle' || status === 'loading') && <SkeletonGrid />}

        {status === 'failed' && (
          <ErrorState
            message={error ?? 'Failed to fetch the Top 100 Albums feed.'}
            onRetry={handleRetry}
          />
        )}

        {status === 'succeeded' && <AlbumGrid albums={albums} />}
      </MainContent>
    </PageWrapper>
  );
}
