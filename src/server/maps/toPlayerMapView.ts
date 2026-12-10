import { toMapDetail } from '~/server/trpc/helpers/toMapDetail';
import { buildSpellEffectUrl } from '~/utils/mapMeasurement';
import { normalizeMapFogState } from '~/utils/normalizeMapFogState';
import { buildArtworkFileUrl } from '~/server/trpc/helpers/buildArtworkGallery';
import type {
  Artwork,
  MapAsset,
  MapFogStroke,
  MapMeasurementCursor,
  MapMeasurementPreview,
  MapMeasurementShape,
  MapSession,
  PlayerScreenMode,
  PlayerScreenOrientation,
} from '~/server/db/schema';

export interface PlayerMapViewMeasurementShape {
  id: string;
  shapeType: MapMeasurementShape['shapeType'];
  originX: number;
  originY: number;
  extentFeet: number;
  orientation: number | null;
  label: string | null;
  color: string;
  /** Where to play the animated effect from, if this shape came from a
   * spell — a plain 404 (and a client-side fallback to the static shape)
   * when that spell had no matched effect. */
  effectUrl: string | null;
  /** Epoch ms, not a `Date` — this payload also travels as plain
   * `JSON.stringify`'d SSE text (unlike the tRPC/superjson path), so the
   * type stays consistent across both. Null unless `effectUrl` is also
   * set. */
  effectStartedAtMs: number | null;
  /** Whether the clip should loop for as long as this shape stays on the
   * board (an ongoing-duration spell) rather than play once — see
   * `shouldLoopSpellEffect`. Always false without `effectUrl`. */
  effectLoops: boolean;
}

export interface PlayerMapViewMap {
  fileUrl: string;
  kind: 'image' | 'video';
  nativeWidth: number | null;
  nativeHeight: number | null;
  grid: {
    visible: boolean;
    color: string;
    opacity: number;
    cellSize: number;
    originX: number;
    originY: number;
  };
  backgroundColor: string;
  fog: {
    enabled: boolean;
    baseState: 'covered' | 'revealed';
    baselineImage: string | null;
    strokes: Array<MapFogStroke>;
  };
  fogOpacity: number;
  measurementShapes: Array<PlayerMapViewMeasurementShape>;
  /** Multiplier on a shape's label font size — see `mapSessions.
   * measurementLabelScale`. Session-wide, so the DM and player canvases
   * always agree on it (there is no separate player-only override). */
  measurementLabelScale: number;
  /** Multiplier on the "aim" reticle's radius — see `mapSessions.
   * measurementCursorScale`. Same session-wide reasoning as
   * `measurementLabelScale`. */
  measurementCursorScale: number;
}

export interface PlayerMapViewTrackerOverlay {
  anchorX: number;
  anchorY: number;
  scale: number;
  opacity: number;
  showInitiative: boolean;
  showName: boolean;
  showHealth: boolean;
  showConditions: boolean;
}

/** The artwork overlay. Only what the table needs to draw it: no storage
 * path, no folder, no original filename. */
export interface PlayerMapViewArtwork {
  id: string;
  name: string;
  fileUrl: string;
}

export interface PlayerMapView {
  mode: PlayerScreenMode;
  orientation: PlayerScreenOrientation;
  /** Null when nothing is live yet, or the active map has been removed. */
  map: PlayerMapViewMap | null;
  viewport: { x: number; y: number; zoom: number };
  /** Only meaningful in `'both'` mode, but always present — a DM display
   * preference, not player-hidden data, so it needs no filtering here. */
  trackerOverlay: PlayerMapViewTrackerOverlay;
  /** The shape the DM is currently dragging into place, or null when
   * nothing is in progress. Guarded against a stale preview left over from
   * a since-switched-away-from map. */
  livePreviewShape: MapMeasurementPreview | null;
  /** Where the DM's cursor sits while aiming, before there's a shape to
   * preview yet — null once a shape preview exists (it takes over) or
   * nothing is being aimed at all. Same stale-map guard as above. */
  measurementCursor: MapMeasurementCursor | null;
  /** The artwork the DM has put on the table, drawn over every mode. Null
   * when nothing is shown, or the shown piece has since been removed. */
  artwork: PlayerMapViewArtwork | null;
}

const toPlayerMapViewMap = (
  map: MapAsset,
  session: MapSession,
  measurementShapes: ReadonlyArray<MapMeasurementShape>,
): PlayerMapViewMap => {
  const fog = normalizeMapFogState(map.fog);

  return {
    fileUrl: toMapDetail(map).fileUrl,
    kind: map.kind as 'image' | 'video',
    nativeWidth: map.nativeWidth,
    nativeHeight: map.nativeHeight,
    grid: {
      visible: session.gridVisible,
      color: session.gridColor,
      opacity: session.gridOpacity,
      cellSize: map.gridCellSize ?? 0,
      originX: map.gridOriginX,
      originY: map.gridOriginY,
    },
    backgroundColor: session.gridBackgroundColor,
    fog: {
      enabled: fog.enabled,
      baseState: fog.baseState,
      baselineImage: fog.baselineImage,
      strokes: fog.strokes,
    },
    fogOpacity: fog.opacityTable,
    measurementShapes: measurementShapes.map(shape => ({
      id: shape.id,
      shapeType: shape.shapeType,
      originX: shape.originX,
      originY: shape.originY,
      extentFeet: shape.extentFeet,
      orientation: shape.orientation,
      label: shape.label,
      color: shape.color,
      effectUrl: shape.sourceSpellSlug
        ? buildSpellEffectUrl(shape.sourceSpellSlug)
        : null,
      effectStartedAtMs: shape.effectPlaybackStartedAt?.getTime() ?? null,
      effectLoops: shape.effectLoops,
    })),
    measurementLabelScale: session.measurementLabelScale,
    measurementCursorScale: session.measurementCursorScale,
  };
};

/**
 * What the table is allowed to see of the live map session.
 *
 * Mirrors `toPlayerView` on the encounter side: this is the entire payload
 * sent to the player screen, filtered here rather than in a component. The
 * DM's own viewport and fog darkness (`opacityDm`) never appear — only the
 * committed lens (`playerViewport*`) and the table-facing fog opacity do.
 *
 * `measurementShapes` needs no filtering beyond what already exists: every
 * placed shape is meant to be seen, there is no "secret" measurement.
 */
export const toPlayerMapView = (args: {
  session: MapSession;
  map: MapAsset | null;
  measurementShapes: ReadonlyArray<MapMeasurementShape>;
  artwork: Artwork | null;
}): PlayerMapView => {
  const { session, map, measurementShapes, artwork } = args;

  return {
    mode: session.playerScreenMode,
    orientation: session.playerScreenOrientation,
    map: map ? toPlayerMapViewMap(map, session, measurementShapes) : null,
    viewport: {
      x: session.playerViewportX,
      y: session.playerViewportY,
      zoom: session.playerViewportZoom,
    },
    trackerOverlay: {
      anchorX: session.trackerOverlayAnchorX,
      anchorY: session.trackerOverlayAnchorY,
      scale: session.trackerOverlayScale,
      opacity: session.trackerOverlayOpacity,
      showInitiative: session.trackerOverlayShowInitiative,
      showName: session.trackerOverlayShowName,
      showHealth: session.trackerOverlayShowHealth,
      showConditions: session.trackerOverlayShowConditions,
    },
    livePreviewShape:
      session.livePreviewShape && session.livePreviewShape.mapId === map?.id
        ? session.livePreviewShape
        : null,
    measurementCursor:
      session.measurementCursor && session.measurementCursor.mapId === map?.id
        ? session.measurementCursor
        : null,
    artwork:
      artwork &&
      artwork.id === session.displayedArtworkId &&
      artwork.deletedAt === null
        ? {
            id: artwork.id,
            name: artwork.name,
            fileUrl: buildArtworkFileUrl(artwork.id),
          }
        : null,
  };
};
