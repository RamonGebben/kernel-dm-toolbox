import {
  createFolderInputSchema,
  idInputSchema,
  moveToFolderInputSchema,
  renameFolderInputSchema,
  renameItemInputSchema,
} from '~/server/trpc/schemas/common';

export const artworkIdInputSchema = idInputSchema;
export const artworkFolderIdInputSchema = idInputSchema;
export const createArtworkFolderInputSchema = createFolderInputSchema;
export const renameArtworkFolderInputSchema = renameFolderInputSchema;
export const renameArtworkInputSchema = renameItemInputSchema;
export const moveArtworkInputSchema = moveToFolderInputSchema;
