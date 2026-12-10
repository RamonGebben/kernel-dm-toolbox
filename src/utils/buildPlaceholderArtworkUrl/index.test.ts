import { describe, expect, it } from 'vitest';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

describe('buildPlaceholderArtworkUrl', () => {
  it('is an SVG data URL at the requested size', () => {
    const url = buildPlaceholderArtworkUrl(1200, 800);
    const svg = decodeURIComponent(url.split(',')[1]!);

    expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(svg).toContain('width="1200" height="800"');
    expect(svg).toContain('r="200"');
  });
});
