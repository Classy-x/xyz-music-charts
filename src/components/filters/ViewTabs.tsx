'use client';

import React from 'react';
import styled from 'styled-components';
import { Heart, Layers, Trash2 } from 'lucide-react';
import type { ViewMode } from '@/types/album';

const TabsContainer = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const SegmentedGroup = styled.div`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const TabButton = styled.button<{ $active: boolean }>`
  height: 36px;
  padding: 0 0.85rem;
  border-radius: ${({ theme }) => theme.radii.md};
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-size: 0.84rem;
  font-weight: 600;
  background: ${({ $active, theme }) =>
    $active ? theme.colors.surfaceElevated : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.textPrimary : theme.colors.textMuted};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.borderStrong : 'transparent'};
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const CountPill = styled.span<{ $active: boolean }>`
  padding: 0.08rem 0.45rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.72rem;
  font-weight: 700;
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.surfaceElevated};
  color: ${({ $active, theme }) =>
    $active ? '#ffffff' : theme.colors.textSecondary};
`;

const ClearFavButton = styled.button`
  height: 44px;
  padding: 0 0.8rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.8rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.danger};
    border-color: ${({ theme }) => theme.colors.danger};
  }
`;

interface ViewTabsProps {
  viewMode: ViewMode;
  favoritesCount: number;
  onViewModeChange: (mode: ViewMode) => void;
  onClearFavorites: () => void;
}

export default function ViewTabs({
  viewMode,
  favoritesCount,
  onViewModeChange,
  onClearFavorites,
}: ViewTabsProps) {
  return (
    <TabsContainer>
      <SegmentedGroup role="tablist" aria-label="Album list view">
        <TabButton
          type="button"
          role="tab"
          aria-selected={viewMode === 'all'}
          $active={viewMode === 'all'}
          onClick={() => onViewModeChange('all')}
        >
          <Layers size={15} aria-hidden="true" />
          All
        </TabButton>
        <TabButton
          type="button"
          role="tab"
          aria-selected={viewMode === 'favorites'}
          $active={viewMode === 'favorites'}
          onClick={() => onViewModeChange('favorites')}
        >
          <Heart
            size={15}
            aria-hidden="true"
            fill={favoritesCount > 0 ? 'currentColor' : 'none'}
          />
          Favorites
          <CountPill $active={viewMode === 'favorites'}>
            {favoritesCount}
          </CountPill>
        </TabButton>
      </SegmentedGroup>

      {viewMode === 'favorites' && favoritesCount > 0 && (
        <ClearFavButton
          type="button"
          onClick={onClearFavorites}
          aria-label="Clear all favorites"
          title="Clear all favorites"
        >
          <Trash2 size={14} />
          Clear
        </ClearFavButton>
      )}
    </TabsContainer>
  );
}
