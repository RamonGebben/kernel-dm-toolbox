import { getDb } from '~/server/db';
import { artworks } from '~/server/db/schema';
import { receiveUpload } from '~/server/storage/receiveUpload';
import {
  generateArtworkStoragePath,
  toArtworkName,
  validateArtworkUpload,
} from '~/utils/artworkStorage';

/**
 * Multipart upload for a piece of artwork. The insert IS the confirmation;
 * the client invalidates `trpc.artwork.list` by hand.
 */
export const runtime = 'nodejs';

export const POST = (request: Request) =>
  receiveUpload({
    request,
    noun: 'artwork',
    validate: validateArtworkUpload,
    generateStoragePath: generateArtworkStoragePath,
    save: async ({ file, storagePath, folderId, name, accepted }) => {
      const [artwork] = await getDb()
        .insert(artworks)
        .values({
          folderId,
          name: name ?? toArtworkName(file.name),
          storagePath,
          originalFilename: file.name,
          mimeType: accepted.mimeType,
          byteSize: file.size,
        })
        .returning();

      return artwork;
    },
  });
