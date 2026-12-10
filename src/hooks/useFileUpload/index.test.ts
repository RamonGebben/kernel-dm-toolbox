import { describe, expect, it } from 'vitest';
import { toUploadErrorMessage } from '~/hooks/useFileUpload';

describe('toUploadErrorMessage', () => {
  it("shows the server's own reason", () => {
    expect(toUploadErrorMessage({ error: 'File is empty.' })).toBe(
      'File is empty.',
    );
  });

  it.each([null, undefined, 'oops', {}, { error: '' }, { error: 42 }])(
    'falls back to a generic line for %j',
    body => {
      expect(toUploadErrorMessage(body)).toBe('Could not upload that file.');
    },
  );
});
