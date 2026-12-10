'use client';

import { Backdrop } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/Backdrop';
import { ArtworkCard } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard';
import {
  currentLayer,
  useArtworkPresence,
  type ArtworkLayer,
  type ArtworkPresence,
} from '~/organisms/PlayerScreen/components/ArtworkOverlay/hooks/useArtworkPresence';
import type { CardMotion } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardFrame';
import type { PlayerMapViewArtwork } from '~/server/maps/toPlayerMapView';

export interface ArtworkOverlayProps {
  /** The piece the DM has up, straight off the map session stream. */
  artwork: PlayerMapViewArtwork | null;
}

const toCardMotion = (
  presence: ArtworkPresence,
  layer: ArtworkLayer,
): CardMotion => {
  if (presence.phase === 'closing') return 'close';
  if (layer.isLeaving) return 'leave';
  return layer.entrance;
};

/**
 * The artwork the DM shows the table, over whichever mode the player screen
 * is in. Rises into view when shown, crossfades when the DM swaps pieces,
 * and sinks away only when the DM hides it: the table has no control of
 * its own, it is view-only.
 */
export const ArtworkOverlay = ({ artwork }: ArtworkOverlayProps) => {
  const presence = useArtworkPresence(artwork);

  if (presence.phase === 'hidden') return null;

  // Never undefined once open: closing keeps the last piece as current.
  const current = currentLayer(presence);

  return (
    <Backdrop
      $isClosing={presence.phase === 'closing'}
      role="dialog"
      aria-label={`Artwork: ${current?.artwork.name}`}
    >
      {presence.layers.map(layer => (
        <ArtworkCard
          key={layer.artwork.id}
          name={layer.artwork.name}
          fileUrl={layer.artwork.fileUrl}
          motion={toCardMotion(presence, layer)}
        />
      ))}
    </Backdrop>
  );
};
