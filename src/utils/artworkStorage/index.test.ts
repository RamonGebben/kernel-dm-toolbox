import { describe, expect, it } from 'vitest';
import {
  ARTWORK_FILE_ACCEPT,
  ARTWORK_STORAGE_SUBDIR,
  generateArtworkStoragePath,
  toArtworkName,
  toFileExtension,
  validateArtworkUpload,
} from '~/utils/artworkStorage';

const ONE_MB = 1024 * 1024;

describe('validateArtworkUpload', () => {
  it.each([
    ['portrait.png', 'image/png'],
    ['portrait.JPG', 'image/jpeg'],
    ['portrait.jpeg', 'image/jpeg'],
    ['portrait.webp', 'image/webp'],
    ['portrait.gif', 'image/gif'],
    ['portrait.avif', 'image/avif'],
  ])('accepts %s', (filename, mimeType) => {
    expect(
      validateArtworkUpload({
        filename,
        byteSize: ONE_MB,
        maxBytes: 50 * ONE_MB,
      }),
    ).toEqual({ ok: true, mimeType, extension: expect.any(String) });
  });

  it('refuses a video, since artwork is images only', () => {
    const result = validateArtworkUpload({
      filename: 'scene.webm',
      byteSize: ONE_MB,
    });

    expect(result.ok).toBe(false);
  });

  it('refuses an empty file', () => {
    expect(validateArtworkUpload({ filename: 'a.png', byteSize: 0 })).toEqual({
      ok: false,
      reason: 'File is empty.',
    });
  });

  it('refuses a file over the limit and names the limit', () => {
    const result = validateArtworkUpload({
      filename: 'huge.png',
      byteSize: 60 * ONE_MB,
      maxBytes: 50 * ONE_MB,
    });

    expect(result).toEqual({
      ok: false,
      reason: 'File is larger than the 50MB upload limit.',
    });
  });

  it('accepts any size when no limit is set', () => {
    expect(
      validateArtworkUpload({ filename: 'huge.png', byteSize: 600 * ONE_MB })
        .ok,
    ).toBe(true);
  });
});

describe('generateArtworkStoragePath', () => {
  it('puts the file in the artwork subfolder under a generated name', () => {
    const path = generateArtworkStoragePath('../../Evil Name.PNG');

    expect(path).toMatch(
      new RegExp(`^${ARTWORK_STORAGE_SUBDIR}/[0-9a-f-]{36}\\.png$`),
    );
  });
});

describe('toArtworkName', () => {
  it('drops the extension', () => {
    expect(toArtworkName('Goblin King.png')).toBe('Goblin King');
  });

  it('keeps a name that is only an extension as-is', () => {
    expect(toArtworkName('.png')).toBe('.png');
  });
});

describe('ARTWORK_FILE_ACCEPT', () => {
  it('lists every accepted extension', () => {
    expect(ARTWORK_FILE_ACCEPT).toBe('.png,.jpg,.jpeg,.webp,.gif,.avif');
  });
});

describe('toFileExtension', () => {
  it.each([
    ['a.PNG', '.png'],
    ['archive.tar.gz', '.gz'],
    ['../dir.d/name', ''],
    ['C:\\dir.d\\name.webp', '.webp'],
    ['.hidden', ''],
    ['noext', ''],
  ])('%s -> %j', (filename, extension) => {
    expect(toFileExtension(filename)).toBe(extension);
  });
});
