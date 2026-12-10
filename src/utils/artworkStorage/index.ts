/**
 * Pure validation and path helpers for uploaded artwork.
 *
 * Artwork shares the maps' storage root (`MAPS_STORAGE_DIR`) rather than
 * adding a second volume to configure, and lives in its own subfolder so the
 * two never mix on disk. Like a map, the stored name is always
 * server-generated, never derived from the uploaded filename.
 */

export const ARTWORK_STORAGE_SUBDIR = 'artwork';

/**
 * The lowercased extension, dot included, or `''`. Plain string work rather
 * than `node:path`, because the artwork panel imports `ARTWORK_FILE_ACCEPT`
 * from this module into the browser.
 */
export const toFileExtension = (filename: string): string => {
  const basename = filename.slice(
    Math.max(filename.lastIndexOf('/'), filename.lastIndexOf('\\')) + 1,
  );
  const dot = basename.lastIndexOf('.');

  return dot > 0 ? basename.slice(dot).toLowerCase() : '';
};

const ARTWORK_MIME_TYPE_BY_EXTENSION: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

/** For the file picker's `accept`, so it offers exactly what the server takes. */
export const ARTWORK_FILE_ACCEPT = Object.keys(
  ARTWORK_MIME_TYPE_BY_EXTENSION,
).join(',');

export type ArtworkUploadValidation =
  | { ok: true; mimeType: string; extension: string }
  | { ok: false; reason: string };

export const validateArtworkUpload = ({
  filename,
  byteSize,
  maxBytes,
}: {
  filename: string;
  byteSize: number;
  maxBytes?: number;
}): ArtworkUploadValidation => {
  const extension = toFileExtension(filename);
  const mimeType = ARTWORK_MIME_TYPE_BY_EXTENSION[extension];

  if (!mimeType) {
    return {
      ok: false,
      reason: `"${extension || filename}" is not a supported image type. Use PNG, JPG, WEBP, GIF or AVIF.`,
    };
  }

  if (byteSize <= 0) {
    return { ok: false, reason: 'File is empty.' };
  }

  if (maxBytes !== undefined && byteSize > maxBytes) {
    const limitMb = Math.floor(maxBytes / (1024 * 1024));
    return {
      ok: false,
      reason: `File is larger than the ${limitMb}MB upload limit.`,
    };
  }

  return { ok: true, mimeType, extension };
};

/** `artwork/<uuid>.<ext>`, relative to the shared storage root. */
export const generateArtworkStoragePath = (filename: string): string =>
  `${ARTWORK_STORAGE_SUBDIR}/${crypto.randomUUID()}${toFileExtension(filename)}`;

/** A display name from the uploaded file, when the DM gave none: the
 * filename without its extension, which reads far better as a caption on
 * the table than `goblin-king.png`. */
export const toArtworkName = (filename: string): string => {
  const base = filename.slice(
    0,
    filename.length - toFileExtension(filename).length,
  );
  const trimmed = base.trim();

  return trimmed.length > 0 ? trimmed : filename;
};
