'use client';

import styled from 'styled-components';

export const Row = styled.div<{ $isHighlighted: boolean }>`
  display: flex;
  gap: ${props => props.theme.spacing('s')};
  padding: ${props => props.theme.spacing('s')}
    ${props => props.theme.spacing('base')};
  background: ${props => props.theme.color('background')};
  border: ${props => props.theme.borderWidth('s')} solid
    ${props =>
      props.$isHighlighted
        ? props.theme.color('primary')
        : props.theme.color('formBackground', 'emphasis')};
  border-radius: ${props => props.theme.borderRadius('s')};
`;
