import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { env } from '~/env';
import { getDb } from '~/server/db';
import { artworks } from '~/server/db/schema';
import { resolveWithinStorageRoot } from '~/utils/mapStorage';
import {
  generateArtworkStoragePath,
  toArtworkName,
  validateArtworkUpload,
} from '~/utils/artworkStorage';

/**
 * Multipart upload for a piece of artwork: the twin of `/api/maps/upload`,
 * outside tRPC for the same reason (no multipart support). The insert IS
 * the confirmation; the client invalidates `trpc.artwork.list` by hand.
 */
export const runtime = 'nodejs';

export const POST = async (request: Request) => {
  const formData = await request.formData();
  const file = formData.get('file');
  const folderId = formData.get('folderId');
  const name = formData.get('name');

  if (!(file instanceof File)) {
    return Response.json({ error: 'Missing file.' }, { status: 400 });
  }

  const validation = validateArtworkUpload({
    filename: file.name,
    byteSize: file.size,
    maxBytes: env.MAPS_MAX_UPLOAD_BYTES,
  });

  if (!validation.ok) {
    return Response.json({ error: validation.reason }, { status: 400 });
  }

  const storageRoot = resolve(env.MAPS_STORAGE_DIR);
  const storagePath = generateArtworkStoragePath(file.name);
  const absolutePath = resolveWithinStorageRoot(storageRoot, storagePath);

  if (!absolutePath) {
    return Response.json(
      { error: 'Could not resolve a storage path.' },
      { status: 500 },
    );
  }

  try {
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));

    const [artwork] = await getDb()
      .insert(artworks)
      .values({
        folderId:
          typeof folderId === 'string' && folderId.length > 0 ? folderId : null,
        name:
          typeof name === 'string' && name.trim().length > 0
            ? name.trim()
            : toArtworkName(file.name),
        storagePath,
        originalFilename: file.name,
        mimeType: validation.mimeType,
        byteSize: file.size,
      })
      .returning();

    return Response.json(artwork, { status: 201 });
  } catch (error) {
    console.error('Failed to save uploaded artwork:', error);
    return Response.json(
      { error: 'Could not save the uploaded artwork.' },
      { status: 400 },
    );
  }
};
