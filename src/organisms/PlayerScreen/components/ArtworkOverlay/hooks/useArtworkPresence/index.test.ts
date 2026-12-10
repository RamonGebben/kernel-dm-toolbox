import { describe, expect, it } from 'vitest';
import {
  HIDDEN_ARTWORK,
  isArtworkPresenceSettling,
  presentArtwork,
  settleArtworkPresence,
} from '~/organisms/PlayerScreen/components/ArtworkOverlay/hooks/useArtworkPresence';

const art = (id: string, name = `Art ${id}`) => ({
  id,
  name,
  fileUrl: `/api/artwork/${id}/file`,
});

const ids = (state: ReturnType<typeof presentArtwork>) =>
  state.layers.map(layer => [layer.artwork.id, layer.isLeaving]);

describe('presentArtwork', () => {
  it('stays hidden when nothing is shown', () => {
    expect(presentArtwork(HIDDEN_ARTWORK, null)).toBe(HIDDEN_ARTWORK);
  });

  it('rises into view on the first open', () => {
    expect(presentArtwork(HIDDEN_ARTWORK, art('a'))).toEqual({
      phase: 'open',
      layers: [{ artwork: art('a'), entrance: 'rise', isLeaving: false }],
    });
  });

  it('crossfades to a different piece without closing', () => {
    const open = presentArtwork(HIDDEN_ARTWORK, art('a'));
    const swapped = presentArtwork(open, art('b'));

    expect(swapped.phase).toBe('open');
    expect(ids(swapped)).toEqual([
      ['a', true],
      ['b', false],
    ]);
    expect(swapped.layers[1]!.entrance).toBe('fade');
  });

  it('keeps a piece in place when only its name changes', () => {
    const open = presentArtwork(HIDDEN_ARTWORK, art('a'));
    const renamed = presentArtwork(open, art('a', 'Grubnak'));

    expect(ids(renamed)).toEqual([['a', false]]);
    expect(renamed.layers[0]!.artwork.name).toBe('Grubnak');
    expect(renamed.layers[0]!.entrance).toBe('rise');
  });

  it('closes while keeping the piece mounted to animate away', () => {
    const open = presentArtwork(HIDDEN_ARTWORK, art('a'));
    const closing = presentArtwork(open, null);

    expect(closing.phase).toBe('closing');
    expect(ids(closing)).toEqual([['a', false]]);
  });

  it('reopens the same piece if shown again mid-close', () => {
    const closing = presentArtwork(
      presentArtwork(HIDDEN_ARTWORK, art('a')),
      null,
    );

    expect(presentArtwork(closing, art('a')).phase).toBe('open');
  });

  it('brings a piece back on top when the DM flips back to it quickly', () => {
    const state = [art('a'), art('b'), art('a')].reduce(
      presentArtwork,
      HIDDEN_ARTWORK,
    );

    expect(ids(state)).toEqual([
      ['b', true],
      ['a', false],
    ]);
  });
});

describe('settleArtworkPresence', () => {
  it('unmounts a closed overlay', () => {
    const closing = presentArtwork(
      presentArtwork(HIDDEN_ARTWORK, art('a')),
      null,
    );

    expect(isArtworkPresenceSettling(closing)).toBe(true);
    expect(settleArtworkPresence(closing)).toBe(HIDDEN_ARTWORK);
  });

  it('drops a piece that has faded out', () => {
    const swapped = presentArtwork(
      presentArtwork(HIDDEN_ARTWORK, art('a')),
      art('b'),
    );
    const settled = settleArtworkPresence(swapped);

    expect(ids(settled)).toEqual([['b', false]]);
    expect(isArtworkPresenceSettling(settled)).toBe(false);
  });

  it('leaves a settled overlay alone', () => {
    const open = presentArtwork(HIDDEN_ARTWORK, art('a'));

    expect(settleArtworkPresence(open)).toBe(open);
  });
});
