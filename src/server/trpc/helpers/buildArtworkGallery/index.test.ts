import { describe, expect, it } from 'vitest';
import {
  buildArtworkFileUrl,
  buildArtworkGallery,
} from '~/server/trpc/helpers/buildArtworkGallery';

const artwork = (id: string, folderId: string | null, createdAtMs: number) => ({
  id,
  name: `Art ${id}`,
  folderId,
  createdAt: new Date(createdAtMs),
});

describe('buildArtworkGallery', () => {
  it('groups artwork under its folder, ordered by the folder sortOrder', () => {
    const gallery = buildArtworkGallery({
      folders: [
        { id: 'f2', name: 'Places', sortOrder: 1 },
        { id: 'f1', name: 'NPCs', sortOrder: 0 },
      ],
      artworks: [artwork('a1', 'f2', 1)],
    });

    expect(gallery.folders.map(folder => folder.id)).toEqual(['f1', 'f2']);
    expect(gallery.folders[1]!.artworks.map(item => item.id)).toEqual(['a1']);
    expect(gallery.folders[0]!.artworks).toEqual([]);
  });

  it('puts artwork with no folder in unfiledArtworks, oldest first', () => {
    const gallery = buildArtworkGallery({
      folders: [],
      artworks: [artwork('late', null, 20), artwork('early', null, 10)],
    });

    expect(gallery.unfiledArtworks.map(item => item.id)).toEqual([
      'early',
      'late',
    ]);
  });

  it('gives every item the URL its bytes are served from', () => {
    const gallery = buildArtworkGallery({
      folders: [],
      artworks: [artwork('a1', null, 1)],
    });

    expect(gallery.unfiledArtworks[0]).toEqual({
      id: 'a1',
      name: 'Art a1',
      folderId: null,
      fileUrl: '/api/artwork/a1/file',
    });
    expect(buildArtworkFileUrl('a1')).toBe('/api/artwork/a1/file');
  });
});
