import { describe, expect, it } from 'vitest';
import { toArtworkGalleryViewState } from '~/organisms/ArtworkGalleryPanel/hooks/useArtworkGallery';

const item = (id: string, folderId: string | null = null) => ({
  id,
  name: `Art ${id}`,
  folderId,
  fileUrl: `/api/artwork/${id}/file`,
});

const gallery = {
  folders: [
    { id: 'f1', name: 'NPCs', sortOrder: 0, artworks: [item('a1', 'f1')] },
  ],
  unfiledArtworks: [item('a2')],
};

describe('toArtworkGalleryViewState', () => {
  it('defaults to an empty gallery with nothing shown while pending', () => {
    expect(toArtworkGalleryViewState(undefined, undefined)).toEqual({
      folders: [],
      unfiledArtworks: [],
      displayedArtwork: null,
    });
  });

  it('finds the shown piece inside a folder', () => {
    expect(toArtworkGalleryViewState(gallery, 'a1').displayedArtwork).toEqual(
      item('a1', 'f1'),
    );
  });

  it('finds the shown piece among the unfiled', () => {
    expect(toArtworkGalleryViewState(gallery, 'a2').displayedArtwork?.id).toBe(
      'a2',
    );
  });

  it('reads an id missing from the gallery as nothing shown', () => {
    expect(
      toArtworkGalleryViewState(gallery, 'gone').displayedArtwork,
    ).toBeNull();
  });
});
