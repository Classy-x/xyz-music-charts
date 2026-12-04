'use client';

import React from 'react';
import styled, { keyframes } from 'styled-components';

const shimmer = keyframes`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 1.25rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1.5rem;
  }
`;

const SkeletonCard = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const ShimmerBlock = styled.div`
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.surfaceElevated} 25%,
    ${({ theme }) => theme.colors.surfaceHover} 50%,
    ${({ theme }) => theme.colors.surfaceElevated} 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s infinite linear;
  border-radius: ${({ theme }) => theme.radii.md};
`;

const ArtworkPlaceholder = styled(ShimmerBlock)`
  width: 100%;
  aspect-ratio: 1;
`;

const LinePlaceholder = styled(ShimmerBlock)<{ $width: string; $height?: string }>`
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height ?? '14px'};
  border-radius: ${({ theme }) => theme.radii.sm};
`;

const MetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.25rem;
`;

export default function SkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <Grid aria-label="Loading albums" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index}>
          <ArtworkPlaceholder />
          <LinePlaceholder $width="82%" $height="16px" />
          <LinePlaceholder $width="56%" $height="13px" />
          <MetaRow>
            <LinePlaceholder $width="38%" $height="20px" />
            <LinePlaceholder $width="24%" $height="16px" />
          </MetaRow>
        </SkeletonCard>
      ))}
    </Grid>
  );
}
