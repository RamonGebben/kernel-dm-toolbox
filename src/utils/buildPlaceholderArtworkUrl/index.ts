import { tokens } from '~/theme/tokens';

/**
 * A self-contained SVG image as a data URL, at a given pixel size: a
 * stand-in for an uploaded piece wherever there is no server to serve one
 * (Storybook). Coloured from the theme tokens, so no hex lives here.
 */
export const buildPlaceholderArtworkUrl = (
  width: number,
  height: number,
): string => {
  const palette = tokens.modes.light.colorPalette;
  const radius = Math.min(width, height) / 4;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="${palette.secondary.base}"/>`,
    `<circle cx="${width / 2}" cy="${height / 2}" r="${radius}" fill="${palette.primary.base}"/>`,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
