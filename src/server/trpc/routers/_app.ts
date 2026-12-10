import { createTRPCRouter } from '~/server/trpc/init';
import { healthRouter } from '~/server/trpc/routers/health';
import { libraryRouter } from '~/server/trpc/routers/library';
import { charactersRouter } from '~/server/trpc/routers/characters';
import { partyRouter } from '~/server/trpc/routers/party';
import { bastionsRouter } from '~/server/trpc/routers/bastions';
import { bastionTurnsRouter } from '~/server/trpc/routers/bastionTurns';
import { customCreaturesRouter } from '~/server/trpc/routers/customCreatures';
import { encounterRouter } from '~/server/trpc/routers/encounter';
import { presetsRouter } from '~/server/trpc/routers/presets';
import { mapsRouter } from '~/server/trpc/routers/maps';
import { artworkRouter } from '~/server/trpc/routers/artwork';

/**
 * The root router. One domain router per file beside this one; register it
 * here and nowhere else.
 */
export const appRouter = createTRPCRouter({
  health: healthRouter,
  library: libraryRouter,
  characters: charactersRouter,
  party: partyRouter,
  bastions: bastionsRouter,
  bastionTurns: bastionTurnsRouter,
  customCreatures: customCreaturesRouter,
  encounter: encounterRouter,
  presets: presetsRouter,
  maps: mapsRouter,
  artwork: artworkRouter,
});

/**
 * Crosses the server/client boundary as a **type-only** import so no server
 * code is ever pulled into the browser bundle.
 */
export type AppRouter = typeof appRouter;
