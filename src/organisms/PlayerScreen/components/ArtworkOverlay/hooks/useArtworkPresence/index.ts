'use client';

import { useEffect, useState } from 'react';
import type { PlayerMapViewArtwork } from '~/server/maps/toPlayerMapView';

/**
 * How long the overlay's longest transition runs. Once it has passed, a
 * closed overlay unmounts and a crossfaded-out piece is dropped. The styled
 * pieces read the same constant, so the two cannot drift apart.
 */
export const ARTWORK_TRANSITION_MS = 600;

/** `rise` is the first open (scale up into place); `fade` is a piece
 * crossfading in over the one before it. */
export type ArtworkEntrance = 'rise' | 'fade';

export interface ArtworkLayer {
  artwork: PlayerMapViewArtwork;
  entrance: ArtworkEntrance;
  /** Fading out underneath the piece that replaced it. */
  isLeaving: boolean;
}

export interface ArtworkPresence {
  /** `closing` keeps the last piece mounted while it animates away. */
  phase: 'hidden' | 'open' | 'closing';
  /** Bottom to top; the last one not leaving is the piece on show. */
  layers: Array<ArtworkLayer>;
}

export const HIDDEN_ARTWORK: ArtworkPresence = { phase: 'hidden', layers: [] };

const currentLayer = (state: ArtworkPresence) =>
  state.layers.findLast(layer => !layer.isLeaving);

/**
 * The overlay's next state when the DM shows a piece (or `null` to hide).
 * Pure, so the open/close/crossfade sequencing is tested without a DOM.
 */
export const presentArtwork = (
  state: ArtworkPresence,
  artwork: PlayerMapViewArtwork | null,
): ArtworkPresence => {
  if (!artwork) {
    if (state.phase === 'hidden' || state.phase === 'closing') return state;
    return { phase: 'closing', layers: state.layers };
  }

  if (state.phase === 'hidden') {
    return {
      phase: 'open',
      layers: [{ artwork, entrance: 'rise', isLeaving: false }],
    };
  }

  const current = currentLayer(state);

  // The same piece again: a rename, or a reopen while it was closing.
  if (current?.artwork.id === artwork.id) {
    return {
      phase: 'open',
      layers: state.layers.map(layer =>
        layer === current ? { ...layer, artwork } : layer,
      ),
    };
  }

  return {
    phase: 'open',
    layers: [
      ...state.layers
        .filter(layer => layer.artwork.id !== artwork.id)
        .map(layer => ({ ...layer, isLeaving: true })),
      { artwork, entrance: 'fade', isLeaving: false },
    ],
  };
};

/** Whether a transition is still running that `settleArtworkPresence` will
 * have to tidy up after. */
export const isArtworkPresenceSettling = (state: ArtworkPresence): boolean =>
  state.phase === 'closing' || state.layers.some(layer => layer.isLeaving);

/** After a transition: a closed overlay is gone, a faded-out piece too. */
export const settleArtworkPresence = (
  state: ArtworkPresence,
): ArtworkPresence => {
  if (state.phase === 'closing') return HIDDEN_ARTWORK;
  if (!state.layers.some(layer => layer.isLeaving)) return state;

  return { ...state, layers: state.layers.filter(layer => !layer.isLeaving) };
};

/** A frame from the SSE stream is a fresh object every time, so changes are
 * detected by value, not identity. */
const toArtworkKey = (artwork: PlayerMapViewArtwork | null) =>
  artwork ? `${artwork.id}\n${artwork.name}\n${artwork.fileUrl}` : null;

/**
 * Turns "which piece the DM has up" into what the overlay draws while it
 * animates between pieces: a thin wrapper over the pure helpers above.
 */
export const useArtworkPresence = (
  artwork: PlayerMapViewArtwork | null,
): ArtworkPresence => {
  const [presence, setPresence] = useState(() =>
    presentArtwork(HIDDEN_ARTWORK, artwork),
  );
  const [shownKey, setShownKey] = useState(() => toArtworkKey(artwork));

  // Adjusting state while rendering, React's pattern for reacting to a prop
  // change without an effect and the extra render it costs.
  const key = toArtworkKey(artwork);
  if (key !== shownKey) {
    setShownKey(key);
    setPresence(presentArtwork(presence, artwork));
  }

  useEffect(() => {
    if (!isArtworkPresenceSettling(presence)) return;

    const timer = setTimeout(
      () => setPresence(settleArtworkPresence),
      ARTWORK_TRANSITION_MS,
    );

    return () => clearTimeout(timer);
  }, [presence]);

  return presence;
};
