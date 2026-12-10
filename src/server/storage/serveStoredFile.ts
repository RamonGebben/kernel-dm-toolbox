import 'server-only';

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';
import { resolveWithinStorageRoot } from '~/utils/mapStorage';

const RANGE_PATTERN = /bytes=(\d*)-(\d*)/;

const notFound = () => new Response('Not found', { status: 404 });

const toWebStream = (
  absolutePath: string,
  range?: { start: number; end: number },
) =>
  Readable.toWeb(
    createReadStream(absolutePath, range),
  ) as unknown as ReadableStream;

export interface ServeStoredFileOptions {
  request: Request;
  /** The storage root the row's path is relative to (`MAPS_STORAGE_DIR`, …). */
  storageDir: string;
  /** The row's server-generated storage path; `null` when no row was found. */
  storagePath: string | null;
  mimeType: string;
  cacheControl: string;
}

/**
 * Streams a stored upload from disk, with range support so a video can
 * seek instead of downloading in full first. The caller looks the row up
 * by id or slug and passes its path: a client never names a file. A path
 * that escapes the storage root, or a file missing on disk, is a 404.
 */
export const serveStoredFile = async ({
  request,
  storageDir,
  storagePath,
  mimeType,
  cacheControl,
}: ServeStoredFileOptions) => {
  if (storagePath === null) return notFound();

  const absolutePath = resolveWithinStorageRoot(
    resolve(storageDir),
    storagePath,
  );
  const stats = absolutePath
    ? await stat(absolutePath).catch(() => null)
    : null;

  if (!absolutePath || !stats) return notFound();

  const baseHeaders = {
    'Content-Type': mimeType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': cacheControl,
  };
  const range = request.headers.get('range');

  if (!range) {
    return new Response(toWebStream(absolutePath), {
      headers: { ...baseHeaders, 'Content-Length': String(stats.size) },
    });
  }

  const match = RANGE_PATTERN.exec(range);
  const start = match?.[1] ? Number(match[1]) : 0;
  const end = match?.[2] ? Number(match[2]) : stats.size - 1;

  return new Response(toWebStream(absolutePath, { start, end }), {
    status: 206,
    headers: {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${stats.size}`,
      'Content-Length': String(end - start + 1),
    },
  });
};
