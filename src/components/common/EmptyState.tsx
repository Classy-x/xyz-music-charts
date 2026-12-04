'use client';

import React from 'react';
import styled from 'styled-components';
import { Heart, SearchX } from 'lucide-react';

const Wrapper = styled.div`
  max-width: 480px;
  margin: 3rem auto;
  padding: 2.25rem 1.75rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
`;

const IconCircle = styled.div`
  width: 52px;
  height: 52px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  color: ${({ theme }) => theme.colors.textSecondary};
  display: grid;
  place-items: center;
`;

const Title = styled.h2`
  font-size: 1.15rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Description = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.5;
`;

const ActionButton = styled.button`
  margin-top: 0.35rem;
  padding: 0.62rem 1.25rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  font-size: 0.88rem;
  font-weight: 600;
  transition: background-color 0.15s ease, transform 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-1px);
  }
`;

interface EmptyStateProps {
  variant: 'no-matches' | 'no-favorites';
  onAction: () => void;
}

export default function EmptyState({ variant, onAction }: EmptyStateProps) {
  const isFavorites = variant === 'no-favorites';

  return (
    <Wrapper>
      <IconCircle aria-hidden="true">
        {isFavorites ? <Heart size={24} /> : <SearchX size={24} />}
      </IconCircle>
      <Title>
        {isFavorites ? 'No favorite albums yet' : 'No matching albums found'}
      </Title>
      <Description>
        {isFavorites
          ? 'Tap the heart icon on any album card to save it to your personal shortlist.'
          : 'Try adjusting your search query or clearing your active genre filters.'}
      </Description>
      <ActionButton type="button" onClick={onAction}>
        {isFavorites ? 'Browse Top 100' : 'Reset Filters'}
      </ActionButton>
    </Wrapper>
  );
}
