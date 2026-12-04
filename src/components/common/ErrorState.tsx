'use client';

import React from 'react';
import styled from 'styled-components';
import { AlertCircle, RefreshCw } from 'lucide-react';

const Container = styled.div`
  max-width: 520px;
  margin: 3rem auto;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

const IconWrap = styled.div`
  width: 52px;
  height: 52px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.dangerSubtle};
  color: ${({ theme }) => theme.colors.danger};
  display: grid;
  place-items: center;
`;

const Title = styled.h2`
  font-size: 1.2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Message = styled.p`
  font-size: 0.92rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.5;
`;

const RetryButton = styled.button`
  margin-top: 0.35rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.25rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 600;
  transition: background-color 0.15s ease, transform 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-1px);
  }
`;

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Container role="alert">
      <IconWrap aria-hidden="true">
        <AlertCircle size={26} />
      </IconWrap>
      <Title>Unable to Load Charts</Title>
      <Message>{message}</Message>
      <RetryButton type="button" onClick={onRetry}>
        <RefreshCw size={16} />
        Try Again
      </RetryButton>
    </Container>
  );
}
