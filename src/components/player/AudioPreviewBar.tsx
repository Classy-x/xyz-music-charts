'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styled from 'styled-components';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  closePlayer,
  setIsPlaying,
  toggleMute,
  togglePlayPause,
} from '@/store/playerSlice';

const Bar = styled.aside`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 45;
  border-top: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) =>
    theme.name === 'dark'
      ? 'rgba(18, 22, 31, 0.94)'
      : 'rgba(255, 255, 255, 0.95)'};
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: ${({ theme }) => theme.shadows.player};
`;

const BarInner = styled.div`
  max-width: 1360px;
  margin: 0 auto;
  padding: 0.7rem 1.25rem;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 0.85rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: minmax(220px, 1fr) minmax(260px, 1.2fr) auto;
    padding: 0.75rem 2rem;
  }
`;

const TrackMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
`;

const Thumb = styled.div`
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radii.sm};
  overflow: hidden;
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.surfaceElevated};
`;

const MetaText = styled.div`
  min-width: 0;
`;

const TrackName = styled.p`
  font-size: 0.88rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SubText = styled.p`
  font-size: 0.76rem;
  color: ${({ theme }) => theme.colors.textMuted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ScrubberGroup = styled.div`
  display: none;
  align-items: center;
  gap: 0.65rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    display: flex;
  }
`;

const TimeText = styled.span`
  font-size: 0.74rem;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.textMuted};
  min-width: 34px;
  text-align: center;
`;

const RangeSlider = styled.input`
  flex: 1;
  accent-color: ${({ theme }) => theme.colors.accent};
  cursor: pointer;
`;

const ControlsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const PlayButton = styled.button`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  display: grid;
  place-items: center;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
  }
`;

const IconButton = styled.button`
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

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const rounded = Math.floor(sec);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function AudioPreviewBar() {
  const dispatch = useAppDispatch();
  const { currentAlbum, currentTrack, isPlaying, isMuted } = useAppSelector(
    (state) => state.player
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);

  const previewUrl = currentTrack?.previewUrl ?? '';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !previewUrl) return;

    audio.src = previewUrl;
    audio.currentTime = 0;

    if (isPlaying) {
      void audio.play().catch(() => {
        dispatch(setIsPlaying(false));
      });
    }
  }, [previewUrl, dispatch, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !previewUrl) return;

    if (isPlaying) {
      void audio.play().catch(() => {
        dispatch(setIsPlaying(false));
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, previewUrl, dispatch]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  if (!currentTrack || !currentAlbum) {
    return null;
  }

  return (
    <Bar aria-label="Audio preview player">
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const nextDuration = event.currentTarget.duration;
          if (Number.isFinite(nextDuration) && nextDuration > 0) {
            setDuration(nextDuration);
          }
        }}
        onEnded={() => {
          setCurrentTime(0);
          dispatch(setIsPlaying(false));
        }}
        onError={() => dispatch(setIsPlaying(false))}
      />

      <BarInner>
        <TrackMeta>
          <Thumb>
            <Image
              src={currentAlbum.coverUrl}
              alt={currentAlbum.title}
              fill
              sizes="44px"
              unoptimized={currentAlbum.coverUrl.startsWith('data:')}
              style={{ objectFit: 'cover' }}
            />
          </Thumb>
          <MetaText>
            <TrackName>{currentTrack.title}</TrackName>
            <SubText>
              {currentTrack.artist} • {currentAlbum.title}
            </SubText>
          </MetaText>
        </TrackMeta>

        <ScrubberGroup>
          <TimeText>{formatSeconds(currentTime)}</TimeText>
          <RangeSlider
            type="range"
            min={0}
            max={duration || 30}
            step={0.25}
            value={Math.min(currentTime, duration || 30)}
            aria-label="Audio preview progress"
            onChange={(event) => {
              const nextTime = Number.parseFloat(event.target.value);
              setCurrentTime(nextTime);
              if (audioRef.current) {
                audioRef.current.currentTime = nextTime;
              }
            }}
          />
          <TimeText>{formatSeconds(duration)}</TimeText>
        </ScrubberGroup>

        <ControlsGroup>
          <PlayButton
            type="button"
            onClick={() => dispatch(togglePlayPause())}
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          >
            {isPlaying ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
          </PlayButton>

          <IconButton
            type="button"
            onClick={() => dispatch(toggleMute())}
            aria-label={isMuted ? 'Unmute preview' : 'Mute preview'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </IconButton>

          <IconButton
            type="button"
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.pause();
              }
              dispatch(closePlayer());
            }}
            aria-label="Close audio player"
          >
            <X size={16} />
          </IconButton>
        </ControlsGroup>
      </BarInner>
    </Bar>
  );
}
