'use client';

import React from 'react';
import styled from 'styled-components';
import AlbumCard from '@/components/albums/AlbumCard';
import type { Album } from '@/types/album';

const Grid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 1.25rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1.5rem;
  }
`;

interface AlbumGridProps {
  albums: Album[];
  favoriteIds: Set<string>;
  onToggleFavorite: (albumId: string) => void;
  onSelectAlbum?: (album: Album) => void;
}

export default function AlbumGrid({
  albums,
  favoriteIds,
  onToggleFavorite,
  onSelectAlbum,
}: AlbumGridProps) {
  return (
    <Grid aria-label="Top 100 Albums">
      {albums.map((album) => (
        <AlbumCard
          key={album.id}
          album={album}
          isFavorite={favoriteIds.has(album.id)}
          onToggleFavorite={onToggleFavorite}
          onSelectAlbum={onSelectAlbum}
        />
      ))}
    </Grid>
  );
}
