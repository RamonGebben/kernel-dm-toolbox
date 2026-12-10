import { and, eq, isNull } from 'drizzle-orm';
import { env } from '~/env';
import { getDb } from '~/server/db';
import { maps } from '~/server/db/schema';
import { serveStoredFile } from '~/server/storage/serveStoredFile';

/**
 * Serves an uploaded map's bytes, looked up by DB id — never by a
 * client-supplied filesystem path. Range support (in `serveStoredFile`) is
 * what lets a `.webm` map play/seek instead of needing to download in full
 * before it can start.
 *
 * Both the DM canvas and the player canvas fetch this same URL.
 */
export const runtime = 'nodejs';

export const GET = async (
  request: Request,
  { params }: { params: Promise<{ mapId: string }> },
) => {
  const { mapId } = await params;

  const map = await getDb().query.maps.findFirst({
    where: and(eq(maps.id, mapId), isNull(maps.deletedAt)),
  });

  return serveStoredFile({
    request,
    storageDir: env.MAPS_STORAGE_DIR,
    storagePath: map?.storagePath ?? null,
    mimeType: map?.mimeType ?? '',
    cacheControl: 'private, max-age=31536000, immutable',
  });
};
