'use client';

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react';
import type { AlbumSortOption } from '@/types/album';

const ToolbarWrapper = styled.section`
  margin-bottom: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const ControlsRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const SearchField = styled.div`
  position: relative;
  flex: 1;
  max-width: 100%;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    max-width: 440px;
  }
`;

const SearchIconWrap = styled.span`
  position: absolute;
  left: 0.95rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textMuted};
  display: flex;
  pointer-events: none;
`;

const SearchInput = styled.input`
  width: 100%;
  height: 44px;
  padding: 0 2.6rem 0 2.75rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: 0.92rem;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.accentSubtle};
  }
`;

const ClearButton = styled.button`
  position: absolute;
  right: 0.6rem;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.radii.full};
  color: ${({ theme }) => theme.colors.textMuted};
  display: grid;
  place-items: center;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
    background: ${({ theme }) => theme.colors.surfaceElevated};
  }
`;

const RightControls = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
`;

const SortWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
`;

const SortIconWrap = styled.span`
  position: absolute;
  left: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
  display: flex;
  pointer-events: none;
`;

const SortSelect = styled.select`
  height: 44px;
  padding: 0 1rem 0 2.35rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const ResetButton = styled.button`
  height: 44px;
  padding: 0 0.95rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.84rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const GenreRail = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.35rem;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    height: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.borderStrong};
    border-radius: ${({ theme }) => theme.radii.full};
  }
`;

const GenreChip = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  padding: 0.42rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.82rem;
  font-weight: 600;
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.accent : theme.colors.border};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.surface};
  color: ${({ $active, theme }) =>
    $active ? '#ffffff' : theme.colors.textSecondary};
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.accentHover : theme.colors.surfaceElevated};
    color: ${({ $active, theme }) =>
      $active ? '#ffffff' : theme.colors.textPrimary};
  }
`;

interface FilterToolbarProps {
  searchQuery: string;
  selectedGenre: string;
  sortBy: AlbumSortOption;
  genres: string[];
  hasActiveFilters: boolean;
  onSearchChange: (query: string) => void;
  onGenreChange: (genre: string) => void;
  onSortChange: (sort: AlbumSortOption) => void;
  onResetFilters: () => void;
  children?: React.ReactNode;
}

export default function FilterToolbar({
  searchQuery,
  selectedGenre,
  sortBy,
  genres,
  hasActiveFilters,
  onSearchChange,
  onGenreChange,
  onSortChange,
  onResetFilters,
  children,
}: FilterToolbarProps) {
  const [inputValue, setInputValue] = useState(searchQuery);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onSearchChange(nextValue);
    }, 250);
  };

  const handleClearSearch = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setInputValue('');
    onSearchChange('');
  };

  const handleReset = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setInputValue('');
    onResetFilters();
  };

  return (
    <ToolbarWrapper aria-label="Album filters and sorting">
      <ControlsRow>
        <SearchField>
          <SearchIconWrap aria-hidden="true">
            <Search size={17} />
          </SearchIconWrap>
          <SearchInput
            type="search"
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Search albums, artists, or genres..."
            aria-label="Search albums, artists, or genres"
          />
          {inputValue && (
            <ClearButton
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              <X size={15} />
            </ClearButton>
          )}
        </SearchField>

        <RightControls>
          {children}

          <SortWrapper>
            <SortIconWrap aria-hidden="true">
              <ArrowUpDown size={15} />
            </SortIconWrap>
            <SortSelect
              aria-label="Sort albums"
              value={sortBy}
              onChange={(event) =>
                onSortChange(event.target.value as AlbumSortOption)
              }
            >
              <option value="rank">Chart Rank (#1–100)</option>
              <option value="title-asc">Title (A–Z)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
              <option value="newest">Newest Releases</option>
            </SortSelect>
          </SortWrapper>

          {hasActiveFilters && (
            <ResetButton type="button" onClick={handleReset}>
              <RotateCcw size={14} />
              Reset
            </ResetButton>
          )}
        </RightControls>
      </ControlsRow>

      <GenreRail role="group" aria-label="Filter by genre">
        <GenreChip
          type="button"
          $active={selectedGenre === 'All'}
          aria-pressed={selectedGenre === 'All'}
          onClick={() => onGenreChange('All')}
        >
          All Genres
        </GenreChip>
        {genres.map((genre) => (
          <GenreChip
            key={genre}
            type="button"
            $active={selectedGenre === genre}
            aria-pressed={selectedGenre === genre}
            onClick={() => onGenreChange(genre)}
          >
            {genre}
          </GenreChip>
        ))}
      </GenreRail>
    </ToolbarWrapper>
  );
}
