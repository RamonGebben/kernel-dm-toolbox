'use client';

import { useState } from 'react';

/**
 * The message to show for a refused upload: the server's own reason when it
 * sent one (`{ error }`, as both upload routes do), a generic line when it
 * did not.
 */
export const toUploadErrorMessage = (body: unknown): string => {
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string' &&
    body.error.length > 0
  ) {
    return body.error;
  }

  return 'Could not upload that file.';
};

/**
 * A multipart upload to one of the plain route handlers (`/api/maps/upload`,
 * `/api/artwork/upload`), which live outside tRPC because it has no
 * multipart support. The server's insert IS the confirmation, so
 * `onUploaded` is where the caller invalidates its list: this hook's
 * equivalent of a mutation's `onSuccess`.
 */
export const useFileUpload = (
  url: string,
  onUploaded: () => Promise<unknown>,
) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const upload = async (file: File, folderId: string | null) => {
    setUploadError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.set('file', file);
    if (folderId) formData.set('folderId', folderId);

    try {
      const response = await fetch(url, { method: 'POST', body: formData });

      if (!response.ok) {
        setUploadError(
          toUploadErrorMessage(await response.json().catch(() => null)),
        );
        return;
      }

      await onUploaded();
    } catch {
      setUploadError('Could not reach the server.');
    } finally {
      setIsUploading(false);
    }
  };

  return { isUploading, uploadError, upload };
};
