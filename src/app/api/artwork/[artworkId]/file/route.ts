import { and, eq, isNull } from 'drizzle-orm';
import { env } from '~/env';
import { getDb } from '~/server/db';
import { artworks } from '~/server/db/schema';
import { serveStoredFile } from '~/server/storage/serveStoredFile';

/**
 * Serves an uploaded artwork's bytes, looked up by DB id — never by a
 * client-supplied path. The DM's thumbnail and the player overlay both read
 * this URL.
 */
export const runtime = 'nodejs';

export const GET = async (
  request: Request,
  { params }: { params: Promise<{ artworkId: string }> },
) => {
  const { artworkId } = await params;

  const artwork = await getDb().query.artworks.findFirst({
    where: and(eq(artworks.id, artworkId), isNull(artworks.deletedAt)),
  });

  return serveStoredFile({
    request,
    storageDir: env.MAPS_STORAGE_DIR,
    storagePath: artwork?.storagePath ?? null,
    mimeType: artwork?.mimeType ?? '',
    cacheControl: 'private, max-age=31536000, immutable',
  });
};
