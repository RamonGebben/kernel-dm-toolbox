'use client';

import { Button } from '~/atoms/Button';
import {
  GalleryRow,
  type GalleryRowFolderOption,
} from '~/molecules/GalleryRow';

export type MapRowFolderOption = GalleryRowFolderOption;

export interface MapRowProps {
  name: string;
  kind: string;
  hasGridCalibration: boolean;
  folderOptions: ReadonlyArray<MapRowFolderOption>;
  currentFolderId: string | null;
  isLoaded: boolean;
  onLoad: () => void;
  onRename: (name: string) => void;
  onMove: (folderId: string | null) => void;
  onRemove: () => void;
}

/** One map in the gallery: a `GalleryRow` whose action loads it onto the table. */
export const MapRow = ({
  name,
  kind,
  hasGridCalibration,
  folderOptions,
  currentFolderId,
  isLoaded,
  onLoad,
  onRename,
  onMove,
  onRemove,
}: MapRowProps) => (
  <GalleryRow
    name={name}
    nameLabel="Map name"
    meta={`${kind === 'video' ? 'Video' : 'Image'} · ${
      hasGridCalibration ? 'Grid calibrated' : 'No grid calibration'
    }`}
    isHighlighted={isLoaded}
    folderOptions={folderOptions}
    currentFolderId={currentFolderId}
    onRename={onRename}
    onMove={onMove}
    onRemove={onRemove}
    action={
      <Button
        variant={isLoaded ? 'primary' : 'secondary'}
        size="sm"
        onClick={onLoad}
        aria-pressed={isLoaded}
        aria-label={isLoaded ? `${name} is loaded` : `Load ${name}`}
      >
        {isLoaded ? 'Loaded' : 'Load map'}
      </Button>
    }
  />
);
