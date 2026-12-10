'use client';

import {
  FolderGallery,
  type FolderGalleryCopy,
} from '~/molecules/FolderGallery';
import { MapRow } from '~/molecules/MapRow';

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

export interface MapGalleryViewProps {
  isPending: boolean;
  folders: ReadonlyArray<MapGalleryFolder>;
  unfiledMaps: ReadonlyArray<MapGalleryItem>;
  isUploading: boolean;
  uploadError: string | null;
  /** Which map is live on the table right now — null once none is loaded. */
  activeMapId: string | null;
  onLoad: (id: string) => void;
  onUpload: (file: File, folderId: string | null) => void;
  onCreateFolder: (name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onRenameMap: (id: string, name: string) => void;
  onMoveMap: (id: string, folderId: string | null) => void;
  onRemoveMap: (id: string) => void;
}

const MAP_FILE_ACCEPT = '.png,.jpg,.jpeg,.webp,.webm';

const MAP_GALLERY_COPY: FolderGalleryCopy = {
  uploadLabel: 'Upload map',
  uploadInputLabel: 'Upload a map file',
  loadingLabel: 'Loading maps',
  emptyTitle: 'No maps yet',
  emptyDescription: 'Upload a battle map to get started.',
};

/**
 * The map gallery: upload, folders, and every uploaded map, each row able
 * to load its map onto the table. Presentational — every state is reachable
 * from a story because nothing here fetches.
 */
export const MapGalleryView = ({
  isPending,
  folders,
  unfiledMaps,
  isUploading,
  uploadError,
  activeMapId,
  onLoad,
  onUpload,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onRenameMap,
  onMoveMap,
  onRemoveMap,
}: MapGalleryViewProps) => (
  <FolderGallery
    isPending={isPending}
    folders={folders.map(folder => ({
      id: folder.id,
      name: folder.name,
      items: folder.maps,
    }))}
    unfiledItems={unfiledMaps}
    isUploading={isUploading}
    uploadError={uploadError}
    accept={MAP_FILE_ACCEPT}
    copy={MAP_GALLERY_COPY}
    onUpload={onUpload}
    onCreateFolder={onCreateFolder}
    onRenameFolder={onRenameFolder}
    onDeleteFolder={onDeleteFolder}
    renderItem={(map, { folderOptions, currentFolderId }) => (
      <MapRow
        name={map.name}
        kind={map.kind}
        hasGridCalibration={map.hasGridCalibration}
        folderOptions={folderOptions}
        currentFolderId={currentFolderId}
        isLoaded={map.id === activeMapId}
        onLoad={() => onLoad(map.id)}
        onRename={name => onRenameMap(map.id, name)}
        onMove={folderId => onMoveMap(map.id, folderId)}
        onRemove={() => onRemoveMap(map.id)}
      />
    )}
  />
);
