'use client';

import styled from 'styled-components';
import { TextArea as BaseTextArea } from '~/atoms/TextArea';

/** Monospace textarea sized for pasting AI-generated creature JSON. */
export const JsonTextArea = styled(BaseTextArea)`
  min-height: 12rem;
  font-family: ${props => props.theme.fontFamily('mono')};
  font-size: ${props => props.theme.fontSize('s')};
  line-height: ${props => props.theme.lineHeight('base')};
`;
