'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '~/trpc/react';
import { useFileUpload } from '~/hooks/useFileUpload';

export interface MapGalleryItem {
  id: string;
  name: string;
  kind: string;
  fileUrl: string;
  hasGridCalibration: boolean;
}

export interface MapGalleryFolder {
  id: string;
  name: string;
  maps: Array<MapGalleryItem>;
}

type RawGallery =
  | { folders: Array<MapGalleryFolder>; unfiledMaps: Array<MapGalleryItem> }
  | undefined;

/**
 * Defaults an unfetched/pending gallery to empty, so `undefined` never
 * reaches a `.map()` further down.
 */
export const toMapGalleryViewState = (gallery: RawGallery) => ({
  folders: gallery?.folders ?? [],
  unfiledMaps: gallery?.unfiledMaps ?? [],
});

export const useMapGallery = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const list = useQuery(trpc.maps.list.queryOptions());

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: trpc.maps.list.queryKey() });

  const createFolder = useMutation(
    trpc.maps.createFolder.mutationOptions({ onSuccess: invalidate }),
  );
  const renameFolder = useMutation(
    trpc.maps.renameFolder.mutationOptions({ onSuccess: invalidate }),
  );
  const deleteFolder = useMutation(
    trpc.maps.deleteFolder.mutationOptions({ onSuccess: invalidate }),
  );
  const renameMap = useMutation(
    trpc.maps.rename.mutationOptions({ onSuccess: invalidate }),
  );
  const moveMap = useMutation(
    trpc.maps.move.mutationOptions({ onSuccess: invalidate }),
  );
  const removeMap = useMutation(
    trpc.maps.remove.mutationOptions({ onSuccess: invalidate }),
  );
  const setActiveMap = useMutation(
    trpc.maps.setActiveMap.mutationOptions({
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: trpc.maps.getSession.queryKey(),
        }),
    }),
  );

  /** Upload lives outside tRPC (no multipart support), see `useFileUpload`. */
  const { isUploading, uploadError, upload } = useFileUpload(
    '/api/maps/upload',
    invalidate,
  );

  return {
    isPending: list.isPending,
    ...toMapGalleryViewState(list.data),
    isUploading,
    uploadError,
    onUpload: upload,
    onCreateFolder: (name: string) => createFolder.mutate({ name }),
    onRenameFolder: (id: string, name: string) =>
      renameFolder.mutate({ id, name }),
    onDeleteFolder: (id: string) => deleteFolder.mutate({ id }),
    onRenameMap: (id: string, name: string) => renameMap.mutate({ id, name }),
    onMoveMap: (id: string, folderId: string | null) =>
      moveMap.mutate({ id, folderId }),
    onRemoveMap: (id: string) => removeMap.mutate({ id }),
    onSetActiveMap: (id: string) => setActiveMap.mutate({ mapId: id }),
  };
};
