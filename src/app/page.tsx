import { Suspense } from 'react';
import AlbumExplorer from '@/components/albums/AlbumExplorer';
import SkeletonGrid from '@/components/albums/SkeletonGrid';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '2rem' }}>
          <SkeletonGrid />
        </div>
      }
    >
      <AlbumExplorer />
    </Suspense>
  );
}
