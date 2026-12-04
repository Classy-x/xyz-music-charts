'use client';

import React from 'react';
import styled from 'styled-components';
import { Disc3, Moon, Sun } from 'lucide-react';
import { useThemeMode } from '@/components/providers/ThemeWrapper';

const HeaderBar = styled.header`
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    theme.name === 'dark'
      ? 'rgba(10, 12, 16, 0.84)'
      : 'rgba(248, 250, 252, 0.88)'};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
`;

const HeaderInner = styled.div`
  max-width: 1360px;
  margin: 0 auto;
  padding: 0.9rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 1rem 2rem;
  }
`;

const BrandGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
`;

const LogoMark = styled.div`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.accent} 0%,
    ${({ theme }) => theme.colors.secondaryAccent} 100%
  );
  color: #ffffff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-shadow: 0 6px 18px ${({ theme }) => theme.colors.accentSubtle};
`;

const BrandText = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const BrandTitle = styled.span`
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1.2;
`;

const BrandSubtitle = styled.span`
  font-size: 0.78rem;
  color: ${({ theme }) => theme.colors.textMuted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ActionsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
`;

const LiveBadge = styled.span`
  display: none;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: inline-flex;
  }
`;

const LiveDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.success};
`;

const ThemeButton = styled.button`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surfaceElevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textPrimary};
  display: grid;
  place-items: center;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    transform 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
    border-color: ${({ theme }) => theme.colors.borderStrong};
    transform: translateY(-1px);
  }
`;

export default function AppHeader() {
  const { mode, toggleTheme } = useThemeMode();

  return (
    <HeaderBar>
      <HeaderInner>
        <BrandGroup>
          <LogoMark aria-hidden="true">
            <Disc3 size={22} />
          </LogoMark>
          <BrandText>
            <BrandTitle>XYZ Music</BrandTitle>
            <BrandSubtitle>Top 100 Albums Chart</BrandSubtitle>
          </BrandText>
        </BrandGroup>

        <ActionsGroup>
          <LiveBadge>
            <LiveDot aria-hidden="true" />
            US iTunes Top 100
          </LiveBadge>

          <ThemeButton
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
          >
            {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </ThemeButton>
        </ActionsGroup>
      </HeaderInner>
    </HeaderBar>
  );
}
