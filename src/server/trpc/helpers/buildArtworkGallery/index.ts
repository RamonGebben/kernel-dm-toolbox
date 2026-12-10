/**
 * Pure shaping of the raw folder/artwork rows into what the artwork panel
 * renders: folders with their contained pieces, and the pieces left
 * unfiled. The artwork twin of `buildMapGallery`.
 */

export interface ArtworkGalleryItem {
  id: string;
  name: string;
  folderId: string | null;
  fileUrl: string;
}

export interface ArtworkGalleryFolder {
  id: string;
  name: string;
  sortOrder: number;
  artworks: Array<ArtworkGalleryItem>;
}

export interface ArtworkGallery {
  folders: Array<ArtworkGalleryFolder>;
  unfiledArtworks: Array<ArtworkGalleryItem>;
}

interface FolderRow {
  id: string;
  name: string;
  sortOrder: number;
}

interface ArtworkRow {
  id: string;
  name: string;
  folderId: string | null;
  createdAt: Date;
}

/** Where an artwork's bytes are served from: the DM thumbnail and the
 * player overlay both read this one URL. */
export const buildArtworkFileUrl = (id: string): string =>
  `/api/artwork/${id}/file`;

const toGalleryItem = (artwork: ArtworkRow): ArtworkGalleryItem => ({
  id: artwork.id,
  name: artwork.name,
  folderId: artwork.folderId,
  fileUrl: buildArtworkFileUrl(artwork.id),
});

/** Oldest first, so a freshly uploaded piece lands at the bottom of its
 * list rather than reshuffling what the DM is already looking at. */
const byCreatedAt = (a: ArtworkRow, b: ArtworkRow) =>
  a.createdAt.getTime() - b.createdAt.getTime();

export const buildArtworkGallery = ({
  folders,
  artworks,
}: {
  folders: ReadonlyArray<FolderRow>;
  artworks: ReadonlyArray<ArtworkRow>;
}): ArtworkGallery => {
  const sortedFolders = [...folders].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedArtworks = [...artworks].sort(byCreatedAt);

  return {
    folders: sortedFolders.map(folder => ({
      id: folder.id,
      name: folder.name,
      sortOrder: folder.sortOrder,
      artworks: sortedArtworks
        .filter(artwork => artwork.folderId === folder.id)
        .map(toGalleryItem),
    })),
    unfiledArtworks: sortedArtworks
      .filter(artwork => artwork.folderId === null)
      .map(toGalleryItem),
  };
};
