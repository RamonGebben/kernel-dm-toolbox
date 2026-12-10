import { z } from 'zod';

/** The shape of nearly every "act on one row by id" mutation input across
 * every domain router — a single client-generated UUID. */
export const idInputSchema = z.object({ id: z.uuid() });

const folderName = z.string().trim().min(1).max(80);
const itemName = z.string().trim().min(1).max(120);

/** A foldered gallery's inputs (maps, artwork): one-level folders, items
 * renamed in place and moved between folders or to the root. */
export const createFolderInputSchema = z.object({ name: folderName });

export const renameFolderInputSchema = z.object({
  id: z.uuid(),
  name: folderName,
});

export const renameItemInputSchema = z.object({ id: z.uuid(), name: itemName });

export const moveToFolderInputSchema = z.object({
  id: z.uuid(),
  folderId: z.uuid().nullable(),
});
