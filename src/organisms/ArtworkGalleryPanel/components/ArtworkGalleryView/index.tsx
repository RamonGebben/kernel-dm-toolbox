'use client';

import { Button } from '~/atoms/Button';
import { MutedCaption } from '~/atoms/MutedCaption';
import { MutedNote } from '~/atoms/MutedNote';
import {
  FolderGallery,
  type FolderGalleryCopy,
} from '~/molecules/FolderGallery';
import { GalleryRow } from '~/molecules/GalleryRow';
import { OnTableBanner } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView/components/OnTableBanner';
import { OnTableName } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView/components/OnTableName';
import { ARTWORK_FILE_ACCEPT } from '~/utils/artworkStorage';

export interface ArtworkGalleryItem {
  id: string;
  name: string;
  fileUrl: string;
}

export interface ArtworkGalleryFolder {
  id: string;
  name: string;
  artworks: ReadonlyArray<ArtworkGalleryItem>;
}

export interface ArtworkGalleryViewProps {
  isPending: boolean;
  folders: ReadonlyArray<ArtworkGalleryFolder>;
  unfiledArtworks: ReadonlyArray<ArtworkGalleryItem>;
  isUploading: boolean;
  uploadError: string | null;
  /** The piece up on the player screen right now, or null. */
  displayedArtwork: ArtworkGalleryItem | null;
  onShow: (id: string) => void;
  onHide: () => void;
  onUpload: (file: File, folderId: string | null) => void;
  onCreateFolder: (name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onRenameArtwork: (id: string, name: string) => void;
  onMoveArtwork: (id: string, folderId: string | null) => void;
  onRemoveArtwork: (id: string) => void;
}

const ARTWORK_GALLERY_COPY: FolderGalleryCopy = {
  uploadLabel: 'Upload artwork',
  uploadInputLabel: 'Upload an artwork image',
  loadingLabel: 'Loading artwork',
  emptyTitle: 'No artwork yet',
  emptyDescription:
    'Upload a portrait, a location or a handout to show it to the table.',
};

/**
 * The artwork library: upload, folders, and a Show button per piece that
 * puts it up on the player screen as an overlay. What's up stays up until
 * the DM hides it, so the banner above the list always says what's showing
 * and how to take it down. Presentational: every state is a story.
 */
export const ArtworkGalleryView = ({
  isPending,
  folders,
  unfiledArtworks,
  isUploading,
  uploadError,
  displayedArtwork,
  onShow,
  onHide,
  onUpload,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onRenameArtwork,
  onMoveArtwork,
  onRemoveArtwork,
}: ArtworkGalleryViewProps) => (
  <FolderGallery
    isPending={isPending}
    folders={folders.map(folder => ({
      id: folder.id,
      name: folder.name,
      items: folder.artworks,
    }))}
    unfiledItems={unfiledArtworks}
    isUploading={isUploading}
    uploadError={uploadError}
    accept={ARTWORK_FILE_ACCEPT}
    copy={ARTWORK_GALLERY_COPY}
    header={
      <OnTableStatus displayedArtwork={displayedArtwork} onHide={onHide} />
    }
    onUpload={onUpload}
    onCreateFolder={onCreateFolder}
    onRenameFolder={onRenameFolder}
    onDeleteFolder={onDeleteFolder}
    renderItem={(artwork, { folderOptions, currentFolderId }) => {
      const isShown = artwork.id === displayedArtwork?.id;

      return (
        <GalleryRow
          name={artwork.name}
          nameLabel="Artwork name"
          thumbnailUrl={artwork.fileUrl}
          isHighlighted={isShown}
          folderOptions={folderOptions}
          currentFolderId={currentFolderId}
          onRename={name => onRenameArtwork(artwork.id, name)}
          onMove={folderId => onMoveArtwork(artwork.id, folderId)}
          onRemove={() => onRemoveArtwork(artwork.id)}
          action={
            isShown ? (
              <Button
                variant="primary"
                size="sm"
                onClick={onHide}
                aria-label={`Hide ${artwork.name} from the table`}
              >
                Hide
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onShow(artwork.id)}
                aria-label={`Show ${artwork.name} on the table`}
              >
                Show
              </Button>
            )
          }
        />
      );
    }}
  />
);

interface OnTableStatusProps {
  displayedArtwork: ArtworkGalleryItem | null;
  onHide: () => void;
}

/** A real named subcomponent, so "nothing up" stays a guard clause. */
const OnTableStatus = ({ displayedArtwork, onHide }: OnTableStatusProps) => {
  if (!displayedArtwork) {
    return (
      <OnTableBanner $isShowing={false} aria-label="On the table">
        <MutedNote>Nothing on the table right now.</MutedNote>
      </OnTableBanner>
    );
  }

  return (
    <OnTableBanner $isShowing aria-label="On the table">
      <OnTableName>
        <MutedCaption>On the table: </MutedCaption>
        {displayedArtwork.name}
      </OnTableName>
      <Button size="sm" onClick={onHide}>
        Hide from table
      </Button>
    </OnTableBanner>
  );
};
