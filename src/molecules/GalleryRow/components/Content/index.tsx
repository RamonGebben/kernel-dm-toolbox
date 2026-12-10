'use client';

import styled from 'styled-components';

/** The text column beside an optional thumbnail: name, meta, action. */
export const Content = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${props => props.theme.spacing('xs')};
  min-width: 0;
`;
