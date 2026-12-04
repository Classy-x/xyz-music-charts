'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import styled from 'styled-components';
import { ExternalLink, Heart, Play } from 'lucide-react';
import type { Album } from '@/types/album';

const Card = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.card};
  transition: transform 0.22s ease, box-shadow 0.22s ease,
    border-color 0.22s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.cardHover};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }
`;

const CoverButton = styled.button`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: ${({ theme }) => theme.colors.surfaceElevated};
  overflow: hidden;
  display: block;
  text-align: left;
`;

const CoverOverlay = styled.span`
  position: absolute;
  inset: auto 0.65rem 0.65rem auto;
  z-index: 2;
  padding: 0.35rem 0.7rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: rgba(10, 12, 16, 0.84);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.2s ease, transform 0.2s ease;

  ${Card}:hover &,
  ${CoverButton}:focus-visible & {
    opacity: 1;
    transform: translateY(0);
  }
`;

const CoverWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: ${({ theme }) => theme.colors.surfaceElevated};
  overflow: hidden;
`;

const StyledCoverImage = styled(Image)`
  object-fit: cover;
  transition: transform 0.35s ease;

  ${Card}:hover & {
    transform: scale(1.04);
  }
`;

const RankBadge = styled.span<{ $rank: number }>`
  position: absolute;
  top: 0.65rem;
  left: 0.65rem;
  z-index: 2;
  padding: 0.25rem 0.6rem;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: ${({ $rank }) => ($rank <= 3 ? '#0F172A' : '#F8FAFC')};
  background: ${({ $rank, theme }) => {
    if ($rank === 1) return 'linear-gradient(135deg, #FDE047, #F59E0B)';
    if ($rank === 2) return 'linear-gradient(135deg, #F1F5F9, #94A3B8)';
    if ($rank === 3) return 'linear-gradient(135deg, #FDBA74, #D97706)';
    return theme.colors.badgeBackground;
  }};
  border: 1px solid rgba(255, 255, 255, 0.16);
`;

const FavoriteButton = styled.button<{ $active: boolean }>`
  position: absolute;
  top: 0.65rem;
  right: 0.65rem;
  z-index: 2;
  width: 34px;
  height: 34px;
  border-radius: ${({ theme }) => theme.radii.full};
  display: grid;
  place-items: center;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.badgeBackground};
  color: #ffffff;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.16)'};
  transition: transform 0.15s ease, background-color 0.15s ease;

  &:hover {
    transform: scale(1.08);
    background: ${({ $active, theme }) =>
      $active ? theme.colors.accentHover : theme.colors.accent};
  }
`;

const CardBody = styled.div`
  padding: 0.95rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 0.35rem;
`;

const AlbumTitle = styled.h2`
  font-size: 0.96rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ArtistName = styled.p`
  font-size: 0.84rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ReleaseMeta = styled.p`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 0.1rem;
`;

const FooterRow = styled.div`
  margin-top: auto;
  padding-top: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

const GenrePill = styled.span`
  padding: 0.22rem 0.58rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.72rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 120px;
`;

const RightMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
`;

const PriceTag = styled.span`
  font-size: 0.82rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const ExternalAnchor = styled.a`
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.radii.sm};
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color 0.15s ease, background-color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accentSubtle};
  }
`;

interface AlbumCardProps {
  album: Album;
  isFavorite?: boolean;
  onToggleFavorite?: (albumId: string) => void;
  onSelectAlbum?: (album: Album) => void;
}

export default function AlbumCard({
  album,
  isFavorite = false,
  onToggleFavorite,
  onSelectAlbum,
}: AlbumCardProps) {
  const [imgSrc, setImgSrc] = useState(album.coverUrlLarge || album.coverUrl);

  return (
    <Card>
      <CoverWrapper>
        <RankBadge $rank={album.rank} aria-label={`Chart rank ${album.rank}`}>
          #{album.rank}
        </RankBadge>
        {onToggleFavorite && (
          <FavoriteButton
            type="button"
            $active={isFavorite}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remove ${album.title} from favorites`
                : `Add ${album.title} to favorites`
            }
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            onClick={(event) => {
              event.stopPropagation();
              onToggleFavorite(album.id);
            }}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </FavoriteButton>
        )}
        {onSelectAlbum ? (
          <CoverButton
            type="button"
            onClick={() => onSelectAlbum(album)}
            aria-label={`View tracklist and previews for ${album.title}`}
          >
            <StyledCoverImage
              src={imgSrc}
              alt={`${album.title} by ${album.artist}`}
              fill
              sizes="(max-width: 540px) 50vw, (max-width: 1024px) 25vw, 240px"
              unoptimized={imgSrc.startsWith('data:')}
              onError={() => {
                if (imgSrc !== album.coverUrl) {
                  setImgSrc(album.coverUrl);
                }
              }}
            />
            <CoverOverlay aria-hidden="true">
              <Play size={11} fill="currentColor" />
              Tracks
            </CoverOverlay>
          </CoverButton>
        ) : (
          <StyledCoverImage
            src={imgSrc}
            alt={`${album.title} by ${album.artist}`}
            fill
            sizes="(max-width: 540px) 50vw, (max-width: 1024px) 25vw, 240px"
            unoptimized={imgSrc.startsWith('data:')}
            onError={() => {
              if (imgSrc !== album.coverUrl) {
                setImgSrc(album.coverUrl);
              }
            }}
          />
        )}
      </CoverWrapper>

      <CardBody>
        <AlbumTitle title={album.title}>{album.title}</AlbumTitle>
        <ArtistName title={album.artist}>{album.artist}</ArtistName>
        <ReleaseMeta>
          {album.releaseDateLabel}
          {album.trackCount > 0 ? ` • ${album.trackCount} tracks` : ''}
        </ReleaseMeta>

        <FooterRow>
          <GenrePill title={album.genre}>{album.genre}</GenrePill>
          <RightMeta>
            <PriceTag>{album.priceLabel}</PriceTag>
            {album.itunesUrl && (
              <ExternalAnchor
                href={album.itunesUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${album.title} on Apple Music`}
                title="View on Apple Music"
              >
                <ExternalLink size={14} />
              </ExternalAnchor>
            )}
          </RightMeta>
        </FooterRow>
      </CardBody>
    </Card>
  );
}
