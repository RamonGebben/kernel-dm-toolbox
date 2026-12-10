'use client';

import styled from 'styled-components';

/**
 * The image, as large as the player screen allows at its own aspect ratio:
 * the full width less the frame, or 90% of the height (the rest is the
 * frame and breathing room), whichever runs out first. A small portrait is scaled up to
 * match, because a 400px image is a postage stamp on a TV across the room.
 */
export const CardImage = styled.img<{ $aspectRatio: number }>`
  display: block;
  width: min(
    calc(
      100cqw - 2 *
        (
          ${props => props.theme.spacing('s')} +
            ${props => props.theme.borderWidth('s')}
        )
    ),
    calc(90cqh * ${props => props.$aspectRatio})
  );
  aspect-ratio: ${props => props.$aspectRatio};
  object-fit: contain;
  border-radius: ${props => props.theme.borderRadius('s')};
`;
