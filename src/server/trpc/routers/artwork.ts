import { and, eq, isNull } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, publicProcedure } from '~/server/trpc/init';
import {
  CURRENT_MAP_SESSION_ID,
  artworkFolders,
  artworks,
  mapSessions,
} from '~/server/db/schema';
import {
  artworkFolderIdInputSchema,
  artworkIdInputSchema,
  createArtworkFolderInputSchema,
  moveArtworkInputSchema,
  renameArtworkFolderInputSchema,
  renameArtworkInputSchema,
} from '~/server/trpc/schemas/artwork';
import { buildArtworkGallery } from '~/server/trpc/helpers/buildArtworkGallery';
import {
  tombstoneSyncMeta,
  touchSyncMeta,
} from '~/server/trpc/helpers/touchSyncMeta';
import { publishMapsChanged } from '~/server/maps/events';
import { ensureMapSession } from '~/server/maps/session';
import type { Database } from '~/server/db';
import type { MapSession } from '~/server/db/schema';

const isLiveArtwork = isNull(artworks.deletedAt);
const isLiveFolder = isNull(artworkFolders.deletedAt);

const loadArtwork = async (db: Database, id: string) => {
  const artwork = await db.query.artworks.findFirst({
    where: and(eq(artworks.id, id), isLiveArtwork),
  });

  if (!artwork) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'That artwork no longer exists.',
    });
  }

  return artwork;
};

const loadFolder = async (db: Database, id: string) => {
  const folder = await db.query.artworkFolders.findFirst({
    where: and(eq(artworkFolders.id, id), isLiveFolder),
  });

  if (!folder) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'That folder no longer exists.',
    });
  }

  return folder;
};

/** Points the player screen's overlay at an artwork, or clears it, and
 * tells the player screen. Pass the session when the caller already read it. */
const setDisplayedArtwork = async (
  db: Database,
  artworkId: string | null,
  session?: MapSession,
) => {
  const existing = session ?? (await ensureMapSession(db));

  if (existing.displayedArtworkId === artworkId) return existing;

  const [updated] = await db
    .update(mapSessions)
    .set({
      displayedArtworkId: artworkId,
      ...touchSyncMeta({ version: existing.version, now: new Date() }),
    })
    .where(eq(mapSessions.id, CURRENT_MAP_SESSION_ID))
    .returning();

  publishMapsChanged();

  return updated!;
};

/** Library edits only reach the table when they touch the piece up on it. */
const isDisplayed = async (db: Database, artworkId: string) =>
  (await ensureMapSession(db)).displayedArtworkId === artworkId;

/**
 * The artwork library and the player screen's artwork overlay.
 *
 * Which piece is on the table is a column on the map session
 * (`displayedArtworkId`), so it rides the existing `/api/maps/stream` feed
 * the player screen already holds open. A mutation publishes a maps change
 * only when it changes what the table sees: showing, hiding, and renaming
 * or removing the piece currently up.
 */
export const artworkRouter = createTRPCRouter({
  list: publicProcedure.query(async ({ ctx }) => {
    const [folderRows, artworkRows] = await Promise.all([
      ctx.db.query.artworkFolders.findMany({ where: isLiveFolder }),
      ctx.db.query.artworks.findMany({ where: isLiveArtwork }),
    ]);

    return buildArtworkGallery({ folders: folderRows, artworks: artworkRows });
  }),

  createFolder: publicProcedure
    .input(createArtworkFolderInputSchema)
    .mutation(async ({ ctx, input }) => {
      const [created] = await ctx.db
        .insert(artworkFolders)
        .values({ name: input.name })
        .returning();

      return created;
    }),

  renameFolder: publicProcedure
    .input(renameArtworkFolderInputSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await loadFolder(ctx.db, input.id);

      const [updated] = await ctx.db
        .update(artworkFolders)
        .set({
          name: input.name,
          ...touchSyncMeta({ version: existing.version, now: new Date() }),
        })
        .where(eq(artworkFolders.id, input.id))
        .returning();

      return updated;
    }),

  /** Contained artwork moves to the root: deleting a folder is not deleting
   * what's in it. */
  deleteFolder: publicProcedure
    .input(artworkFolderIdInputSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await loadFolder(ctx.db, input.id);
      const now = new Date();

      await ctx.db
        .update(artworks)
        .set({ folderId: null })
        .where(and(eq(artworks.folderId, input.id), isLiveArtwork));

      await ctx.db
        .update(artworkFolders)
        .set(tombstoneSyncMeta({ version: existing.version, now }))
        .where(eq(artworkFolders.id, input.id));

      return { id: input.id };
    }),

  rename: publicProcedure
    .input(renameArtworkInputSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await loadArtwork(ctx.db, input.id);

      const [updated] = await ctx.db
        .update(artworks)
        .set({
          name: input.name,
          ...touchSyncMeta({ version: existing.version, now: new Date() }),
        })
        .where(eq(artworks.id, input.id))
        .returning();

      if (await isDisplayed(ctx.db, input.id)) publishMapsChanged();

      return updated;
    }),

  move: publicProcedure
    .input(moveArtworkInputSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await loadArtwork(ctx.db, input.id);

      if (input.folderId) await loadFolder(ctx.db, input.folderId);

      const [updated] = await ctx.db
        .update(artworks)
        .set({
          folderId: input.folderId,
          ...touchSyncMeta({ version: existing.version, now: new Date() }),
        })
        .where(eq(artworks.id, input.id))
        .returning();

      return updated;
    }),

  /** Removing the piece on the table also takes it off the table. */
  remove: publicProcedure
    .input(artworkIdInputSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await loadArtwork(ctx.db, input.id);

      await ctx.db
        .update(artworks)
        .set(tombstoneSyncMeta({ version: existing.version, now: new Date() }))
        .where(eq(artworks.id, input.id));

      const session = await ensureMapSession(ctx.db);
      if (session.displayedArtworkId === input.id) {
        await setDisplayedArtwork(ctx.db, null, session);
      }

      return { id: input.id };
    }),

  /** Opens the overlay on the player screen, or swaps the piece in it. */
  show: publicProcedure
    .input(artworkIdInputSchema)
    .mutation(async ({ ctx, input }) => {
      await loadArtwork(ctx.db, input.id);

      return setDisplayedArtwork(ctx.db, input.id);
    }),

  /** Closes the overlay. The only way it closes: the table cannot. */
  hide: publicProcedure.mutation(({ ctx }) =>
    setDisplayedArtwork(ctx.db, null),
  ),
});
