import 'server-only';

import { and, eq, isNull } from 'drizzle-orm';
import { artworks, mapMeasurementShapes, maps } from '~/server/db/schema';
import { ensureMapSession } from '~/server/maps/session';
import {
  toPlayerMapView,
  type PlayerMapView,
} from '~/server/maps/toPlayerMapView';
import type { Database } from '~/server/db';

/**
 * Reads everything one player-screen frame is built from and filters it
 * through `toPlayerMapView`. The I/O half of `/api/maps/stream`, kept apart
 * from the route so an integration test can assert the exact payload the
 * table receives.
 */
export const loadPlayerMapView = async (
  db: Database,
): Promise<PlayerMapView> => {
  const session = await ensureMapSession(db);

  const [activeMap, artwork] = await Promise.all([
    session.activeMapId
      ? db.query.maps.findFirst({
          where: and(eq(maps.id, session.activeMapId), isNull(maps.deletedAt)),
        })
      : undefined,
    session.displayedArtworkId
      ? db.query.artworks.findFirst({
          where: and(
            eq(artworks.id, session.displayedArtworkId),
            isNull(artworks.deletedAt),
          ),
        })
      : undefined,
  ]);

  const measurementShapes = activeMap
    ? await db.query.mapMeasurementShapes.findMany({
        where: and(
          eq(mapMeasurementShapes.mapId, activeMap.id),
          isNull(mapMeasurementShapes.deletedAt),
        ),
      })
    : [];

  return toPlayerMapView({
    session,
    map: activeMap ?? null,
    measurementShapes,
    artwork: artwork ?? null,
  });
};
