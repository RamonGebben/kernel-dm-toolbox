'use client';

import styled from 'styled-components';

/** A small cropped preview, so a DM can find the portrait they want by
 * looking rather than by remembering what they named it. */
export const Thumbnail = styled.img`
  flex-shrink: 0;
  align-self: center;
  width: 4.5rem;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: ${props => props.theme.color('formBackground')};
  border-radius: ${props => props.theme.borderRadius('s')};
`;
