import type { Metadata } from 'next';
import StyledComponentsRegistry from '@/lib/registry';
import ThemeWrapper from '@/components/providers/ThemeWrapper';
import StoreProvider from '@/components/providers/StoreProvider';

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
          <StoreProvider>
            <ThemeWrapper>{children}</ThemeWrapper>
          </StoreProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
