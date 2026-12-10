'use client';

import styled, { css, keyframes } from 'styled-components';
import { ARTWORK_TRANSITION_MS } from '~/organisms/PlayerScreen/components/ArtworkOverlay/hooks/useArtworkPresence';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

/**
 * Dims and blurs whatever the table was showing (map, tracker or both) and
 * centres the artwork over it. A size container, so the card can size its
 * image against the player screen's own box with `cqw`/`cqh`: that box is
 * rotated when the DM forces an orientation, so the viewport units would be
 * the wrong way round.
 */
export const Backdrop = styled.div<{ $isClosing: boolean }>`
  position: absolute;
  inset: 0;
  z-index: ${props => props.theme.zIndex('modal')};
  display: grid;
  place-items: center;
  padding: ${props => props.theme.spacing('l')};
  container-type: size;
  background:
    radial-gradient(
      circle at 50% 40%,
      ${props =>
        `color-mix(in srgb, ${props.theme.color('primary')} 12%, transparent)`}
        0%,
      transparent 60%
    ),
    ${props =>
      `color-mix(in srgb, ${props.theme.color('background')} 82%, transparent)`};
  backdrop-filter: blur(6px);
  animation: ${props =>
    props.$isClosing
      ? css`
          ${fadeOut} ${ARTWORK_TRANSITION_MS}ms ease-in forwards
        `
      : css`
          ${fadeIn} ${ARTWORK_TRANSITION_MS * 0.6}ms ease-out both
        `};

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
  }
`;
