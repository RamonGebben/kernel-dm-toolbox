import { eq } from 'drizzle-orm';
import { env } from '~/env';
import { getDb } from '~/server/db';
import { spellEffects } from '~/server/db/schema';
import { serveStoredFile } from '~/server/storage/serveStoredFile';

/**
 * Serves an animated spell-effect clip, looked up by spell slug — never by
 * a client-supplied filesystem path. Range support (in `serveStoredFile`)
 * is what lets a clip play/seek instead of downloading in full before it
 * can start.
 *
 * A missing row or file is a plain 404 — expected and harmless, since most
 * spells have no matched effect at all (`~/server/library/effectCandidates`)
 * and the canvas already falls back to the plain static shape on a load
 * failure.
 */
export const runtime = 'nodejs';

export const GET = async (
  request: Request,
  { params }: { params: Promise<{ spellSlug: string }> },
) => {
  const { spellSlug } = await params;

  const effect = await getDb().query.spellEffects.findFirst({
    where: eq(spellEffects.spellSlug, spellSlug),
  });

  return serveStoredFile({
    request,
    storageDir: env.EFFECTS_STORAGE_DIR,
    storagePath: effect?.storagePath ?? null,
    mimeType: effect?.mimeType ?? '',
    // Not `immutable`: unlike a map's id, a spell slug can point at a
    // different clip after a future `EFFECT_CANDIDATES` change + re-import,
    // so this URL's content isn't permanently fixed.
    cacheControl: 'private, max-age=3600',
  });
};
