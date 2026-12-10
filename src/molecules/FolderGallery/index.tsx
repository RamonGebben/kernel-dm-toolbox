'use client';

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Button } from '~/atoms/Button';
import { Icon } from '~/atoms/Icon';
import { TextInput } from '~/atoms/TextInput';
import { EmptyState } from '~/atoms/EmptyState';
import { FillStack } from '~/atoms/FillStack';
import { ErrorNote } from '~/atoms/ErrorNote';
import { Stack } from '~/atoms/Stack';
import { SpreadRow } from '~/atoms/SpreadRow';
import { Cluster } from '~/atoms/Cluster';
import { PlainList } from '~/atoms/PlainList';
import { Skeleton } from '~/atoms/Skeleton';
import { Toolbar } from '~/molecules/FolderGallery/components/Toolbar';
import { HiddenFileInput } from '~/molecules/FolderGallery/components/HiddenFileInput';
import { NewFolderForm } from '~/molecules/FolderGallery/components/NewFolderForm';
import { Sections } from '~/molecules/FolderGallery/components/Sections';
import { SectionTitle } from '~/molecules/FolderGallery/components/SectionTitle';
import { CollapseToggle } from '~/molecules/FolderGallery/components/CollapseToggle';
import { Chevron } from '~/molecules/FolderGallery/components/Chevron';
import type { GalleryRowFolderOption } from '~/molecules/GalleryRow';

export interface FolderGalleryFolder<T> {
  id: string;
  name: string;
  items: ReadonlyArray<T>;
}

/** What a row needs to know about where it sits, for its move menu. */
export interface FolderGalleryItemContext {
  folderOptions: ReadonlyArray<GalleryRowFolderOption>;
  currentFolderId: string | null;
}

export interface FolderGalleryCopy {
  /** The upload button ("Upload map"). */
  uploadLabel: string;
  /** The hidden file input's accessible name. */
  uploadInputLabel: string;
  /** The loading skeleton's accessible name ("Loading maps"). */
  loadingLabel: string;
  emptyTitle: string;
  emptyDescription: string;
}

export interface FolderGalleryProps<T extends { id: string }> {
  isPending: boolean;
  folders: ReadonlyArray<FolderGalleryFolder<T>>;
  unfiledItems: ReadonlyArray<T>;
  isUploading: boolean;
  uploadError: string | null;
  /** The file picker's `accept`. */
  accept: string;
  copy: FolderGalleryCopy;
  /** Rendered between the toolbar and the list, above the scroll area. */
  header?: ReactNode;
  renderItem: (item: T, context: FolderGalleryItemContext) => ReactNode;
  onUpload: (file: File, folderId: string | null) => void;
  onCreateFolder: (name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
}

/**
 * An upload button, one level of collapsible folders, and the files left
 * unfiled: the shell the map gallery and the artwork library share. What a
 * row looks like and does is the caller's, through `renderItem`.
 */
export const FolderGallery = <T extends { id: string }>({
  isPending,
  folders,
  unfiledItems,
  isUploading,
  uploadError,
  accept,
  copy,
  header,
  renderItem,
  onUpload,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}: FolderGalleryProps<T>) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newFolderName, setNewFolderName] = useState('');

  const folderOptions: Array<GalleryRowFolderOption> = folders.map(folder => ({
    id: folder.id,
    name: folder.name,
  }));

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onUpload(file, null);
  };

  const handleCreateFolder = (event: FormEvent) => {
    event.preventDefault();
    const name = newFolderName.trim();
    if (!name) return;

    onCreateFolder(name);
    setNewFolderName('');
  };

  return (
    <FillStack>
      <Toolbar>
        <Button
          variant="secondary"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? 'Uploading…' : copy.uploadLabel}
        </Button>
        <HiddenFileInput
          ref={fileInputRef}
          type="file"
          accept={accept}
          aria-label={copy.uploadInputLabel}
          onChange={handleFileChange}
        />
        <NewFolderForm onSubmit={handleCreateFolder}>
          <TextInput
            value={newFolderName}
            placeholder="New folder…"
            aria-label="New folder name"
            onChange={event => setNewFolderName(event.target.value)}
          />
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            disabled={!newFolderName.trim()}
          >
            Add
          </Button>
        </NewFolderForm>
      </Toolbar>

      {uploadError && <ErrorNote role="alert">{uploadError}</ErrorNote>}

      {header}

      <GalleryBody
        isPending={isPending}
        folders={folders}
        unfiledItems={unfiledItems}
        folderOptions={folderOptions}
        copy={copy}
        renderItem={renderItem}
        onRenameFolder={onRenameFolder}
        onDeleteFolder={onDeleteFolder}
      />
    </FillStack>
  );
};

type GalleryBodyProps<T extends { id: string }> = Pick<
  FolderGalleryProps<T>,
  | 'isPending'
  | 'folders'
  | 'unfiledItems'
  | 'copy'
  | 'renderItem'
  | 'onRenameFolder'
  | 'onDeleteFolder'
> & { folderOptions: ReadonlyArray<GalleryRowFolderOption> };

/** A real named subcomponent, so the loading/empty/loaded states stay guard clauses. */
const GalleryBody = <T extends { id: string }>({
  isPending,
  folders,
  unfiledItems,
  folderOptions,
  copy,
  renderItem,
  onRenameFolder,
  onDeleteFolder,
}: GalleryBodyProps<T>) => {
  if (isPending)
    return <Skeleton $height="12rem" aria-label={copy.loadingLabel} />;

  if (!folders.length && !unfiledItems.length) {
    return (
      <EmptyState title={copy.emptyTitle} description={copy.emptyDescription} />
    );
  }

  return (
    <Sections>
      {folders.map(folder => (
        <FolderGroup
          key={folder.id}
          folder={folder}
          folderOptions={folderOptions}
          renderItem={renderItem}
          onRenameFolder={onRenameFolder}
          onDeleteFolder={onDeleteFolder}
        />
      ))}

      {unfiledItems.length > 0 && (
        <Stack $gap="s">
          {folders.length > 0 && <SectionTitle>Unfiled</SectionTitle>}
          <PlainList>
            {unfiledItems.map(item => (
              <li key={item.id}>
                {renderItem(item, { folderOptions, currentFolderId: null })}
              </li>
            ))}
          </PlainList>
        </Stack>
      )}
    </Sections>
  );
};

interface FolderGroupProps<T extends { id: string }> {
  folder: FolderGalleryFolder<T>;
  folderOptions: ReadonlyArray<GalleryRowFolderOption>;
  renderItem: FolderGalleryProps<T>['renderItem'];
  onRenameFolder: FolderGalleryProps<T>['onRenameFolder'];
  onDeleteFolder: FolderGalleryProps<T>['onDeleteFolder'];
}

const FolderGroup = <T extends { id: string }>({
  folder,
  folderOptions,
  renderItem,
  onRenameFolder,
  onDeleteFolder,
}: FolderGroupProps<T>) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(folder.name);
  const [isExpanded, setIsExpanded] = useState(true);
  const listId = useId();

  const commitRename = () => {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== folder.name) onRenameFolder(folder.id, trimmed);
    setIsEditingName(false);
  };

  return (
    <Stack $gap="s">
      <SpreadRow>
        {isEditingName ? (
          <TextInput
            autoFocus
            value={draftName}
            aria-label="Folder name"
            onChange={event => setDraftName(event.target.value)}
            onBlur={commitRename}
            onKeyDown={event => {
              if (event.key === 'Enter') commitRename();
              if (event.key === 'Escape') {
                setDraftName(folder.name);
                setIsEditingName(false);
              }
            }}
          />
        ) : (
          <CollapseToggle
            type="button"
            aria-expanded={isExpanded}
            aria-controls={listId}
            onClick={() => setIsExpanded(current => !current)}
          >
            <Chevron $isExpanded={isExpanded}>
              <Icon name="chevronDown" size="1rem" />
            </Chevron>
            <SectionTitle>
              {folder.name} ({folder.items.length})
            </SectionTitle>
          </CollapseToggle>
        )}
        <Cluster $gap="xs">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditingName(true)}
          >
            Rename
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeleteFolder(folder.id)}
            aria-label={`Delete folder ${folder.name}`}
          >
            Delete
          </Button>
        </Cluster>
      </SpreadRow>
      {isExpanded && (
        <PlainList id={listId}>
          {folder.items.map(item => (
            <li key={item.id}>
              {renderItem(item, { folderOptions, currentFolderId: folder.id })}
            </li>
          ))}
        </PlainList>
      )}
    </Stack>
  );
};
