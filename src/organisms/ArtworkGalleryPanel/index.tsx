'use client';

import { ArtworkGalleryView } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView';
import { useArtworkGallery } from '~/organisms/ArtworkGalleryPanel/hooks/useArtworkGallery';

/**
 * Connected boundary: owns the artwork library query, its mutations, the
 * upload, and which piece is on the table (from `trpc.maps.getSession`), and
 * delegates every pixel to `ArtworkGalleryView`, where the stories live.
 */
export const ArtworkGalleryPanel = () => {
  const gallery = useArtworkGallery();

  return (
    <ArtworkGalleryView
      isPending={gallery.isPending}
      folders={gallery.folders}
      unfiledArtworks={gallery.unfiledArtworks}
      isUploading={gallery.isUploading}
      uploadError={gallery.uploadError}
      displayedArtwork={gallery.displayedArtwork}
      onShow={gallery.onShow}
      onHide={gallery.onHide}
      onUpload={gallery.onUpload}
      onCreateFolder={gallery.onCreateFolder}
      onRenameFolder={gallery.onRenameFolder}
      onDeleteFolder={gallery.onDeleteFolder}
      onRenameArtwork={gallery.onRenameArtwork}
      onMoveArtwork={gallery.onMoveArtwork}
      onRemoveArtwork={gallery.onRemoveArtwork}
    />
  );
};
