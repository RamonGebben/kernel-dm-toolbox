'use client';

import { useCallback, useState, type SyntheticEvent } from 'react';
import {
  CardFrame,
  type CardMotion,
} from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardFrame';
import { CardImage } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardImage';
import { CardCaption } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardCaption';

export interface ArtworkCardProps {
  name: string;
  fileUrl: string;
  motion: CardMotion;
}

/** Until it fails, a card that can't load still shows its caption in a
 * sensibly shaped frame rather than collapsing to nothing. */
const FALLBACK_ASPECT_RATIO = 4 / 3;

/**
 * One piece in its frame with its caption. Waits for the image to decode so
 * it can size the frame to the image's own aspect ratio, and only then lets
 * its entrance animation run.
 */
export const ArtworkCard = ({ name, fileUrl, motion }: ArtworkCardProps) => {
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  // Stable, so React doesn't detach and re-attach the ref on every SSE frame.
  const measure = useCallback((image: HTMLImageElement | null) => {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) {
      return;
    }

    setAspectRatio(image.naturalWidth / image.naturalHeight);
  }, []);

  return (
    <CardFrame $motion={motion} $isReady={aspectRatio !== null}>
      <CardImage
        // An image already in the cache can be complete before `onLoad`
        // is attached, so the ref measures it as well.
        ref={measure}
        src={fileUrl}
        alt={name}
        $aspectRatio={aspectRatio ?? FALLBACK_ASPECT_RATIO}
        onLoad={(event: SyntheticEvent<HTMLImageElement>) =>
          measure(event.currentTarget)
        }
        onError={() => setAspectRatio(FALLBACK_ASPECT_RATIO)}
      />
      <CardCaption>{name}</CardCaption>
    </CardFrame>
  );
};
