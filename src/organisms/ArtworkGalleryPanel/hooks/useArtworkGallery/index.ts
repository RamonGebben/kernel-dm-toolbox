'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '~/trpc/react';
import { useFileUpload } from '~/hooks/useFileUpload';
import type {
  ArtworkGallery,
  ArtworkGalleryItem,
} from '~/server/trpc/helpers/buildArtworkGallery';

/**
 * Defaults a pending gallery to empty, and resolves which piece is on the
 * table from the session's id. A displayed id that is not in the gallery
 * (removed in another tab, mid-refetch) reads as nothing shown, rather than
 * as a banner naming a piece the DM can no longer find.
 */
export const toArtworkGalleryViewState = (
  gallery: ArtworkGallery | undefined,
  displayedArtworkId: string | null | undefined,
) => {
  const folders = gallery?.folders ?? [];
  const unfiledArtworks = gallery?.unfiledArtworks ?? [];
  const everyArtwork: Array<ArtworkGalleryItem> = [
    ...folders.flatMap(folder => folder.artworks),
    ...unfiledArtworks,
  ];

  return {
    folders,
    unfiledArtworks,
    displayedArtwork:
      everyArtwork.find(artwork => artwork.id === displayedArtworkId) ?? null,
  };
};

export const useArtworkGallery = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const list = useQuery(trpc.artwork.list.queryOptions());
  const session = useQuery(trpc.maps.getSession.queryOptions());

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: trpc.artwork.list.queryKey() });
  const invalidateSession = () =>
    queryClient.invalidateQueries({
      queryKey: trpc.maps.getSession.queryKey(),
    });

  const createFolder = useMutation(
    trpc.artwork.createFolder.mutationOptions({ onSuccess: invalidateList }),
  );
  const renameFolder = useMutation(
    trpc.artwork.renameFolder.mutationOptions({ onSuccess: invalidateList }),
  );
  const deleteFolder = useMutation(
    trpc.artwork.deleteFolder.mutationOptions({ onSuccess: invalidateList }),
  );
  const rename = useMutation(
    trpc.artwork.rename.mutationOptions({ onSuccess: invalidateList }),
  );
  const move = useMutation(
    trpc.artwork.move.mutationOptions({ onSuccess: invalidateList }),
  );
  // Removing the piece on the table also takes it off, so both refetch.
  const remove = useMutation(
    trpc.artwork.remove.mutationOptions({
      onSuccess: () => Promise.all([invalidateList(), invalidateSession()]),
    }),
  );
  const show = useMutation(
    trpc.artwork.show.mutationOptions({ onSuccess: invalidateSession }),
  );
  const hide = useMutation(
    trpc.artwork.hide.mutationOptions({ onSuccess: invalidateSession }),
  );

  const { isUploading, uploadError, upload } = useFileUpload(
    '/api/artwork/upload',
    invalidateList,
  );

  return {
    isPending: list.isPending,
    ...toArtworkGalleryViewState(list.data, session.data?.displayedArtworkId),
    isUploading,
    uploadError,
    onUpload: upload,
    onCreateFolder: (name: string) => createFolder.mutate({ name }),
    onRenameFolder: (id: string, name: string) =>
      renameFolder.mutate({ id, name }),
    onDeleteFolder: (id: string) => deleteFolder.mutate({ id }),
    onRenameArtwork: (id: string, name: string) => rename.mutate({ id, name }),
    onMoveArtwork: (id: string, folderId: string | null) =>
      move.mutate({ id, folderId }),
    onRemoveArtwork: (id: string) => remove.mutate({ id }),
    onShow: (id: string) => show.mutate({ id }),
    onHide: () => hide.mutate(),
  };
};
