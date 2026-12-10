'use client';

import styled from 'styled-components';

/** The shown piece's name in the banner: takes the free space and
 * truncates, so a long name never pushes the Hide button off the drawer. */
export const OnTableName = styled.p`
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${props => props.theme.color('background', 'text')};
`;
