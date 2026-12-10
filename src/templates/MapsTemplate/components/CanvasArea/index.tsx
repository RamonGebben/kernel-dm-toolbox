'use client';

import styled from 'styled-components';

/** `isolation` keeps the floating rail and drawer's z-index local to the
 * map: menus and popovers portal to <body>, and must out-rank them. */
export const CanvasArea = styled.div`
  position: relative;
  isolation: isolate;
  flex: 1;
  min-width: 0;
  min-height: 0;
`;
