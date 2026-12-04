import type { Metadata } from 'next';
import StyledComponentsRegistry from '@/lib/registry';
import ThemeWrapper from '@/components/providers/ThemeWrapper';

export const metadata: Metadata = {
  title: 'XYZ Music | Top 100 Albums',
  description:
    'Explore the Top 100 Albums chart with instant search, genre filtering, favorites, and live 30-second track previews.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <ThemeWrapper>{children}</ThemeWrapper>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
