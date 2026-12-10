import 'server-only';

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { env } from '~/env';
import { resolveWithinStorageRoot } from '~/utils/mapStorage';

type UploadValidation<TAccepted> =
  ({ ok: true } & TAccepted) | { ok: false; reason: string };

/** What a route's `save` gets: the written file, ready for its row insert. */
export interface ReceivedUpload<TAccepted> {
  file: File;
  storagePath: string;
  /** The form's `folderId`, or `null` for the root. */
  folderId: string | null;
  /** The form's trimmed `name`, or `null` when none was sent. */
  name: string | null;
  accepted: TAccepted;
}

export interface ReceiveUploadOptions<TAccepted> {
  request: Request;
  /** The thing being uploaded, for error messages ("map", "artwork"). */
  noun: string;
  validate: (input: {
    filename: string;
    byteSize: number;
    maxBytes?: number;
  }) => UploadValidation<TAccepted>;
  generateStoragePath: (filename: string) => string;
  /** Inserts the row; its return value is the response body. */
  save: (upload: ReceivedUpload<TAccepted>) => Promise<unknown>;
}

const toOptionalString = (value: FormDataEntryValue | null) =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;

/**
 * The multipart upload flow shared by every gallery: read the form,
 * validate, write the bytes under `MAPS_STORAGE_DIR` at a server-generated
 * path, then let the route insert its row. Lives outside tRPC (no multipart
 * support), so the insert IS the confirmation.
 */
export const receiveUpload = async <TAccepted>({
  request,
  noun,
  validate,
  generateStoragePath,
  save,
}: ReceiveUploadOptions<TAccepted>) => {
  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return Response.json({ error: 'Missing file.' }, { status: 400 });
  }

  const validation = validate({
    filename: file.name,
    byteSize: file.size,
    maxBytes: env.MAPS_MAX_UPLOAD_BYTES,
  });

  if (!validation.ok) {
    return Response.json({ error: validation.reason }, { status: 400 });
  }

  const storagePath = generateStoragePath(file.name);
  const absolutePath = resolveWithinStorageRoot(
    resolve(env.MAPS_STORAGE_DIR),
    storagePath,
  );

  if (!absolutePath) {
    return Response.json(
      { error: 'Could not resolve a storage path.' },
      { status: 500 },
    );
  }

  try {
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));

    const { ok: _ok, ...accepted } = validation;
    const row = await save({
      file,
      storagePath,
      folderId: toOptionalString(formData.get('folderId')),
      name: toOptionalString(formData.get('name')),
      accepted: accepted as TAccepted,
    });

    return Response.json(row, { status: 201 });
  } catch (error) {
    console.error(`Failed to save uploaded ${noun}:`, error);
    return Response.json(
      { error: `Could not save the uploaded ${noun}.` },
      { status: 400 },
    );
  }
};
