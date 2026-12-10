'use client';

import styled from 'styled-components';

/** What's on the table right now, pinned above the library so the way to
 * take it down is always in reach. Accent-bordered while something is up. */
export const OnTableBanner = styled.section<{ $isShowing: boolean }>`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing('s')};
  padding: ${props => props.theme.spacing('s')};
  background: ${props => props.theme.color('background', 'emphasis')};
  border: ${props => props.theme.borderWidth('s')} solid
    ${props =>
      props.$isShowing
        ? props.theme.color('primary')
        : props.theme.color('formBackground', 'emphasis')};
  border-radius: ${props => props.theme.borderRadius('s')};
`;
