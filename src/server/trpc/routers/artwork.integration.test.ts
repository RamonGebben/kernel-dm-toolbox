import { beforeEach, describe, expect, it } from 'vitest';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from '~/server/db/schema';
import { artworks } from '~/server/db/schema';
import type { Database } from '~/server/db';
import { appRouter } from '~/server/trpc/routers/_app';
import { createCallerFactory } from '~/server/trpc/init';
import { loadPlayerMapView } from '~/server/maps/loadPlayerMapView';

const createCaller = createCallerFactory(appRouter);

let db: Database;
let caller: ReturnType<typeof createCaller>;

beforeEach(async () => {
  const client = createClient({ url: ':memory:' });
  db = drizzle(client, { schema }) as Database;
  await migrate(db, { migrationsFolder: 'src/server/db/migrations' });

  caller = createCaller({
    db,
    headers: new Headers(),
    campaignName: 'Test Campaign',
  });
});

/** Uploads go through a route handler, not tRPC, so tests insert the row. */
const seedArtwork = async (name: string, folderId: string | null = null) => {
  const [row] = await db
    .insert(artworks)
    .values({
      name,
      folderId,
      storagePath: `artwork/${crypto.randomUUID()}.png`,
      originalFilename: `${name}.png`,
      mimeType: 'image/png',
      byteSize: 1024,
    })
    .returning();

  return row!;
};

describe('artwork library', () => {
  it('lists artwork under its folder and the rest as unfiled', async () => {
    const folder = await caller.artwork.createFolder({ name: 'NPCs' });
    const portrait = await seedArtwork('Goblin King', folder!.id);
    await seedArtwork('Tavern');

    const gallery = await caller.artwork.list();

    expect(gallery.folders).toEqual([
      expect.objectContaining({
        name: 'NPCs',
        artworks: [expect.objectContaining({ id: portrait.id })],
      }),
    ]);
    expect(gallery.unfiledArtworks.map(item => item.name)).toEqual(['Tavern']);
  });

  it('moves contained artwork to the root when its folder is deleted', async () => {
    const folder = await caller.artwork.createFolder({ name: 'NPCs' });
    await seedArtwork('Goblin King', folder!.id);

    await caller.artwork.deleteFolder({ id: folder!.id });

    const gallery = await caller.artwork.list();
    expect(gallery.folders).toEqual([]);
    expect(gallery.unfiledArtworks.map(item => item.name)).toEqual([
      'Goblin King',
    ]);
  });

  it('renames and moves a piece', async () => {
    const folder = await caller.artwork.createFolder({ name: 'Places' });
    const piece = await seedArtwork('tavern-final-v2');

    await caller.artwork.rename({ id: piece.id, name: 'The Yawning Portal' });
    await caller.artwork.move({ id: piece.id, folderId: folder!.id });

    const gallery = await caller.artwork.list();
    expect(gallery.folders[0]!.artworks).toEqual([
      expect.objectContaining({ name: 'The Yawning Portal' }),
    ]);
  });
});

describe('showing artwork on the table', () => {
  it('puts nothing on the table by default', async () => {
    expect((await loadPlayerMapView(db)).artwork).toBeNull();
  });

  it('sends the shown piece to the player screen, and only what it needs', async () => {
    const piece = await seedArtwork('Goblin King');

    await caller.artwork.show({ id: piece.id });

    expect((await loadPlayerMapView(db)).artwork).toEqual({
      id: piece.id,
      name: 'Goblin King',
      fileUrl: `/api/artwork/${piece.id}/file`,
    });
    expect((await caller.maps.getSession()).displayedArtworkId).toBe(piece.id);
  });

  it('swaps to another piece without hiding first', async () => {
    const first = await seedArtwork('Goblin King');
    const second = await seedArtwork('Tavern');

    await caller.artwork.show({ id: first.id });
    await caller.artwork.show({ id: second.id });

    expect((await loadPlayerMapView(db)).artwork?.id).toBe(second.id);
  });

  it('stays up until the DM hides it', async () => {
    const piece = await seedArtwork('Goblin King');
    await caller.artwork.show({ id: piece.id });

    await caller.maps.setPlayerScreenMode({ mode: 'map' });
    expect((await loadPlayerMapView(db)).artwork?.id).toBe(piece.id);

    await caller.artwork.hide();
    expect((await loadPlayerMapView(db)).artwork).toBeNull();
  });

  it('carries a rename of the shown piece through to its caption', async () => {
    const piece = await seedArtwork('Goblin King');
    await caller.artwork.show({ id: piece.id });

    await caller.artwork.rename({ id: piece.id, name: 'Grubnak the Bold' });

    expect((await loadPlayerMapView(db)).artwork?.name).toBe(
      'Grubnak the Bold',
    );
  });

  it('takes a removed piece off the table', async () => {
    const piece = await seedArtwork('Goblin King');
    await caller.artwork.show({ id: piece.id });

    await caller.artwork.remove({ id: piece.id });

    expect((await loadPlayerMapView(db)).artwork).toBeNull();
    expect((await caller.maps.getSession()).displayedArtworkId).toBeNull();
  });

  it('refuses to show a piece that is gone', async () => {
    const piece = await seedArtwork('Goblin King');
    await caller.artwork.remove({ id: piece.id });

    await expect(caller.artwork.show({ id: piece.id })).rejects.toThrow(
      'That artwork no longer exists.',
    );
  });
});
