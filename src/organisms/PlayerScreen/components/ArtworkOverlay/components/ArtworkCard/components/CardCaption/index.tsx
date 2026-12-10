'use client';

import styled from 'styled-components';

/** The piece's name under it, sized off the player screen's height so it
 * reads from across the room without dwarfing a small screen. */
export const CardCaption = styled.figcaption`
  max-width: 100cqw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: clamp(
    ${props => props.theme.fontSize('base')},
    3.2cqh,
    ${props => props.theme.fontSize('xl')}
  );
  font-weight: ${props => props.theme.fontWeight('semibold')};
  line-height: ${props => props.theme.lineHeight('tight')};
  letter-spacing: 0.02em;
  color: ${props => props.theme.color('background', 'text')};
`;
