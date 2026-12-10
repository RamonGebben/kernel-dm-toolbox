import { z } from 'zod';
import { idInputSchema } from '~/server/trpc/schemas/common';

export const artworkIdInputSchema = idInputSchema;
export const artworkFolderIdInputSchema = idInputSchema;

export const createArtworkFolderInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export const renameArtworkFolderInputSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(80),
});

export const renameArtworkInputSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(120),
});

export const moveArtworkInputSchema = z.object({
  id: z.uuid(),
  folderId: z.uuid().nullable(),
});
