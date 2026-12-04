'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import styled, { keyframes } from 'styled-components';
import {
  Disc3,
  ExternalLink,
  Heart,
  Loader2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { fetchAlbumTracks } from '@/services/itunesApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { playTrack } from '@/store/playerSlice';
import type { Album, Track } from '@/types/album';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(5, 7, 12, 0.74);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

const Dialog = styled.div`
  width: 100%;
  max-width: 780px;
  max-height: 88vh;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadows.modal};
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 1.25rem 1.4rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  position: relative;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    flex-direction: row;
    align-items: center;
    padding: 1.5rem;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 34px;
  height: 34px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};
  display: grid;
  place-items: center;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const ArtworkBox = styled.div`
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.surfaceElevated};
  box-shadow: ${({ theme }) => theme.shadows.card};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 148px;
    height: 148px;
  }
`;

const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
  padding-right: 2rem;
`;

const MetaBadges = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

const RankPill = styled.span`
  padding: 0.2rem 0.6rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.accentSubtle};
  color: ${({ theme }) => theme.colors.accent};
  font-size: 0.74rem;
  font-weight: 800;
`;

const InfoPill = styled.span`
  padding: 0.2rem 0.6rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.74rem;
  font-weight: 600;
`;

const Title = styled.h2`
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.25;
`;

const Artist = styled.p`
  font-size: 0.96rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SubMeta = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const HeaderActions = styled.div`
  margin-top: 0.45rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
`;

const ActionPill = styled.button<{ $primary?: boolean; $active?: boolean }>`
  padding: 0.48rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.full};
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  font-weight: 600;
  background: ${({ $primary, $active, theme }) => {
    if ($primary) return theme.colors.accent;
    if ($active) return theme.colors.accentSubtle;
    return theme.colors.surfaceElevated;
  }};
  color: ${({ $primary, $active, theme }) => {
    if ($primary) return '#ffffff';
    if ($active) return theme.colors.accent;
    return theme.colors.textPrimary;
  }};
  border: 1px solid
    ${({ $primary, $active, theme }) => {
      if ($primary || $active) return theme.colors.accent;
      return theme.colors.border;
    }};

  &:hover {
    opacity: 0.92;
  }
`;

const ExternalPill = styled.a`
  padding: 0.48rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.full};
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }
`;

const TracklistSection = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.4rem 1.5rem;
`;

const SectionLabel = styled.h3`
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 0.75rem;
`;

const TrackList = styled.ol`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const TrackRow = styled.li<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.58rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accentSubtle : 'transparent'};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.accent : 'transparent'};
  transition: background-color 0.15s ease;

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.accentSubtle : theme.colors.surfaceElevated};
  }
`;

const TrackPlayBtn = styled.button<{ $active: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.full};
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.surfaceElevated};
  color: ${({ $active, theme }) =>
    $active ? '#ffffff' : theme.colors.textPrimary};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.accent : theme.colors.border};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const TrackNumber = styled.span`
  width: 24px;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
  flex-shrink: 0;
`;

const TrackInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const TrackTitle = styled.p<{ $active: boolean }>`
  font-size: 0.9rem;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.textPrimary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const TrackDuration = styled.span`
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.textMuted};
  flex-shrink: 0;
`;

const StatusBox = styled.div`
  padding: 2.25rem 1rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
`;

const RightsNote = styled.p`
  margin-top: 1rem;
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const Spinner = styled(Loader2)`
  animation: ${spin} 0.9s linear infinite;
`;

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return '--:--';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

interface AlbumDetailModalProps {
  album: Album;
  isFavorite: boolean;
  onToggleFavorite: (albumId: string) => void;
  onClose: () => void;
}

export default function AlbumDetailModal({
  album,
  isFavorite,
  onToggleFavorite,
  onClose,
}: AlbumDetailModalProps) {
  const dispatch = useAppDispatch();
  const { currentTrack, isPlaying } = useAppSelector((state) => state.player);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchAlbumTracks(album.id, controller.signal)
      .then((fetched) => {
        if (!controller.signal.aborted) {
          setTracks(fetched);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : 'Unable to fetch tracklist.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [album.id, reloadToken]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const firstPlayableTrack = tracks.find((t) => Boolean(t.previewUrl));

  return (
    <Backdrop
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-modal-title"
      >
        <ModalHeader>
          <CloseButton
            type="button"
            onClick={onClose}
            aria-label="Close album details"
          >
            <X size={18} />
          </CloseButton>

          <ArtworkBox>
            <Image
              src={album.coverUrlLarge || album.coverUrl}
              alt={`${album.title} cover art`}
              fill
              sizes="148px"
              unoptimized={(album.coverUrlLarge || album.coverUrl).startsWith(
                'data:'
              )}
              style={{ objectFit: 'cover' }}
            />
          </ArtworkBox>

          <HeaderInfo>
            <MetaBadges>
              <RankPill>#{album.rank} on Chart</RankPill>
              <InfoPill>{album.genre}</InfoPill>
              <InfoPill>{album.priceLabel}</InfoPill>
            </MetaBadges>
            <Title id="album-modal-title">{album.title}</Title>
            <Artist>{album.artist}</Artist>
            <SubMeta>
              Released {album.releaseDateLabel}
              {album.trackCount > 0 ? ` • ${album.trackCount} songs` : ''}
            </SubMeta>

            <HeaderActions>
              {firstPlayableTrack && (
                <ActionPill
                  type="button"
                  $primary
                  onClick={() =>
                    dispatch(playTrack({ album, track: firstPlayableTrack }))
                  }
                >
                  <Play size={14} fill="currentColor" />
                  Preview Album
                </ActionPill>
              )}

              <ActionPill
                type="button"
                $active={isFavorite}
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite(album.id)}
              >
                <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'Saved' : 'Save'}
              </ActionPill>

              {album.itunesUrl && (
                <ExternalPill
                  href={album.itunesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={14} />
                  Apple Music
                </ExternalPill>
              )}
            </HeaderActions>
          </HeaderInfo>
        </ModalHeader>

        <TracklistSection>
          <SectionLabel>Tracklist &amp; 30-Second Previews</SectionLabel>

          {loading && (
            <StatusBox>
              <Spinner size={24} />
              <span>Loading tracklist from iTunes...</span>
            </StatusBox>
          )}

          {!loading && error && (
            <StatusBox>
              <p>{error}</p>
              <ActionPill
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setReloadToken((n) => n + 1);
                }}
              >
                Retry Tracklist
              </ActionPill>
            </StatusBox>
          )}

          {!loading && !error && tracks.length === 0 && (
            <StatusBox>
              <Disc3 size={24} />
              <p>Tracklist details are currently unavailable for this release.</p>
            </StatusBox>
          )}

          {!loading && !error && tracks.length > 0 && (
            <TrackList>
              {tracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id;
                const isTrackPlaying = isCurrent && isPlaying;

                return (
                  <TrackRow key={track.id} $active={isCurrent}>
                    <TrackPlayBtn
                      type="button"
                      $active={isCurrent}
                      disabled={!track.previewUrl}
                      aria-label={
                        track.previewUrl
                          ? `${isTrackPlaying ? 'Pause' : 'Play'} preview of ${track.title}`
                          : `No preview available for ${track.title}`
                      }
                      onClick={() => dispatch(playTrack({ album, track }))}
                    >
                      {isTrackPlaying ? (
                        <Pause size={14} fill="currentColor" />
                      ) : (
                        <Play size={14} fill="currentColor" />
                      )}
                    </TrackPlayBtn>

                    <TrackNumber>{track.trackNumber}</TrackNumber>

                    <TrackInfo>
                      <TrackTitle $active={isCurrent} title={track.title}>
                        {track.title}
                      </TrackTitle>
                    </TrackInfo>

                    <TrackDuration>
                      {track.previewUrl
                        ? formatDuration(track.durationMs)
                        : 'No preview'}
                    </TrackDuration>
                  </TrackRow>
                );
              })}
            </TrackList>
          )}

          {album.rights && <RightsNote>{album.rights}</RightsNote>}
        </TracklistSection>
      </Dialog>
    </Backdrop>
  );
}
