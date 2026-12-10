'use client';

import styled, { css, keyframes } from 'styled-components';
import { ARTWORK_TRANSITION_MS } from '~/organisms/PlayerScreen/components/ArtworkOverlay/hooks/useArtworkPresence';

/** Which animation a card is in: its entrance, fading out under the piece
 * that replaced it, or closing with the whole overlay. */
export type CardMotion = 'rise' | 'fade' | 'leave' | 'close';

const rise = keyframes`
  from { opacity: 0; transform: translateY(3cqh) scale(0.9); }
  to { opacity: 1; transform: none; }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: none; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const sink = keyframes`
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(2cqh) scale(0.95); }
`;

const MOTION = {
  rise: css`
    ${rise} ${ARTWORK_TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1) both
  `,
  fade: css`
    ${fadeIn} ${ARTWORK_TRANSITION_MS * 0.75}ms ease-out both
  `,
  leave: css`
    ${fadeOut} ${ARTWORK_TRANSITION_MS * 0.75}ms ease-in forwards
  `,
  close: css`
    ${sink} ${ARTWORK_TRANSITION_MS * 0.6}ms ease-in forwards
  `,
} satisfies Record<CardMotion, unknown>;

/**
 * The framed card. Every card shares one grid cell of `Backdrop`, so an
 * outgoing and incoming piece stack exactly on top of each other while they
 * crossfade. Held invisible until its image has decoded (`$isReady`), so it
 * never animates in as an empty frame.
 */
export const CardFrame = styled.figure<{
  $motion: CardMotion;
  $isReady: boolean;
}>`
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${props => props.theme.spacing('s')};
  margin: 0;
  padding: ${props => props.theme.spacing('s')};
  background: ${props => props.theme.color('background', 'emphasis')};
  border: ${props => props.theme.borderWidth('s')} solid
    ${props =>
      `color-mix(in srgb, ${props.theme.color('primary')} 35%, ${props.theme.color('formBackground', 'emphasis')})`};
  border-radius: ${props => props.theme.borderRadius('base')};
  box-shadow: ${props => props.theme.boxShadow('modal')};
  ${props =>
    props.$isReady
      ? css`
          animation: ${MOTION[props.$motion]};
        `
      : css`
          opacity: 0;
        `}

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
  }
`;
