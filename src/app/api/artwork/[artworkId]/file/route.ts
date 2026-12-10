import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';
import { and, eq, isNull } from 'drizzle-orm';
import { env } from '~/env';
import { getDb } from '~/server/db';
import { artworks } from '~/server/db/schema';
import { resolveWithinStorageRoot } from '~/utils/mapStorage';

/**
 * Serves an uploaded artwork's bytes, looked up by DB id — never by a
 * client-supplied path. The DM's thumbnail and the player overlay both read
 * this URL. Images only, so no range support: unlike a `.webm` map there is
 * nothing to seek.
 */
export const runtime = 'nodejs';

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ artworkId: string }> },
) => {
  const { artworkId } = await params;

  const artwork = await getDb().query.artworks.findFirst({
    where: and(eq(artworks.id, artworkId), isNull(artworks.deletedAt)),
  });

  if (!artwork) {
    return new Response('Not found', { status: 404 });
  }

  const storageRoot = resolve(env.MAPS_STORAGE_DIR);
  const absolutePath = resolveWithinStorageRoot(
    storageRoot,
    artwork.storagePath,
  );
  const stats = absolutePath
    ? await stat(absolutePath).catch(() => null)
    : null;

  if (!absolutePath || !stats) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(
    Readable.toWeb(createReadStream(absolutePath)) as unknown as ReadableStream,
    {
      headers: {
        'Content-Type': artwork.mimeType,
        'Content-Length': String(stats.size),
        'Cache-Control': 'private, max-age=31536000, immutable',
      },
    },
  );
};
