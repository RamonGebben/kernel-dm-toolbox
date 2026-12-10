import { getDb } from '~/server/db';
import { maps } from '~/server/db/schema';
import { receiveUpload } from '~/server/storage/receiveUpload';
import { generateMapStoragePath, validateMapUpload } from '~/utils/mapStorage';

/**
 * Multipart upload for a map image or video. The insert IS the
 * confirmation: there is no separate "commit upload" mutation. The client
 * invalidates `trpc.maps.list` by hand once this resolves.
 */
export const runtime = 'nodejs';

export const POST = (request: Request) =>
  receiveUpload({
    request,
    noun: 'map',
    validate: validateMapUpload,
    generateStoragePath: generateMapStoragePath,
    save: async ({ file, storagePath, folderId, name, accepted }) => {
      const [map] = await getDb()
        .insert(maps)
        .values({
          folderId,
          name: name ?? file.name,
          kind: accepted.kind,
          storagePath,
          originalFilename: file.name,
          mimeType: accepted.mimeType,
          byteSize: file.size,
        })
        .returning();

      return map;
    },
  });
