'use client';

import { ArtworkGalleryView } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView';
import { useArtworkGallery } from '~/organisms/ArtworkGalleryPanel/hooks/useArtworkGallery';

/**
 * Connected boundary: owns the artwork library query, its mutations, the
 * upload, and which piece is on the table (from `trpc.maps.getSession`), and
 * delegates every pixel to `ArtworkGalleryView`, where the stories live.
 */
export const ArtworkGalleryPanel = () => (
  <ArtworkGalleryView {...useArtworkGallery()} />
);
