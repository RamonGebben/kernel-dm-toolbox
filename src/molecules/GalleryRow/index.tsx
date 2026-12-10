'use client';

import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '~/atoms/Icon';
import { Portal } from '~/atoms/Portal';
import { TextInput } from '~/atoms/TextInput';
import { SpreadRow } from '~/atoms/SpreadRow';
import { useDismissableMenu } from '~/hooks/useDismissableMenu';
import { useFloatingPosition } from '~/hooks/useFloatingPosition';
import { Row } from '~/molecules/GalleryRow/components/Row';
import { Content } from '~/molecules/GalleryRow/components/Content';
import { Thumbnail } from '~/molecules/GalleryRow/components/Thumbnail';
import { Name } from '~/molecules/GalleryRow/components/Name';
import { Meta } from '~/molecules/GalleryRow/components/Meta';
import { Footer } from '~/molecules/GalleryRow/components/Footer';
import { MenuWrapper } from '~/molecules/GalleryRow/components/MenuWrapper';
import { MenuTrigger } from '~/molecules/GalleryRow/components/MenuTrigger';
import { Menu } from '~/molecules/GalleryRow/components/Menu';
import { MenuLabel } from '~/molecules/GalleryRow/components/MenuLabel';
import { MenuDivider } from '~/molecules/GalleryRow/components/MenuDivider';
import { MenuItem } from '~/molecules/GalleryRow/components/MenuItem';

export interface GalleryRowFolderOption {
  id: string;
  name: string;
}

export interface GalleryRowProps {
  name: string;
  /** The accessible name of the in-place rename field ("Map name"). */
  nameLabel: string;
  /** A small preview beside the name. Omitted, the row is text only. */
  thumbnailUrl?: string;
  /** One line under the name: what kind of thing this is. */
  meta?: ReactNode;
  /** The row's primary action, bottom right (Load map, Show on table). */
  action: ReactNode;
  /** Outlines the row in the accent colour: this one is live. */
  isHighlighted: boolean;
  folderOptions: ReadonlyArray<GalleryRowFolderOption>;
  currentFolderId: string | null;
  onRename: (name: string) => void;
  onMove: (folderId: string | null) => void;
  onRemove: () => void;
}

/**
 * One uploaded file in a foldered gallery: its name (renamable in place),
 * an optional thumbnail, its primary action, and a kebab menu for moving,
 * renaming and removing it. Shared by the map gallery (`MapRow`) and the
 * artwork library.
 */
export const GalleryRow = ({
  name,
  nameLabel,
  thumbnailUrl,
  meta,
  action,
  isHighlighted,
  folderOptions,
  currentFolderId,
  onRename,
  onMove,
  onRemove,
}: GalleryRowProps) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(name);

  const commitRename = () => {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== name) onRename(trimmed);
    setIsEditingName(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') commitRename();
    if (event.key === 'Escape') {
      setDraftName(name);
      setIsEditingName(false);
    }
  };

  return (
    <Row $isHighlighted={isHighlighted}>
      {thumbnailUrl && <Thumbnail src={thumbnailUrl} alt="" loading="lazy" />}
      <Content>
        <SpreadRow $align="flex-start">
          {isEditingName ? (
            <TextInput
              autoFocus
              value={draftName}
              aria-label={nameLabel}
              onChange={event => setDraftName(event.target.value)}
              onBlur={commitRename}
              onKeyDown={handleKeyDown}
            />
          ) : (
            <Name>{name}</Name>
          )}
          <GalleryRowMenu
            name={name}
            folderOptions={folderOptions}
            currentFolderId={currentFolderId}
            onMove={onMove}
            onRename={() => {
              setDraftName(name);
              setIsEditingName(true);
            }}
            onRemove={onRemove}
          />
        </SpreadRow>
        {meta && <Meta>{meta}</Meta>}
        <Footer>{action}</Footer>
      </Content>
    </Row>
  );
};

interface GalleryRowMenuProps {
  name: string;
  folderOptions: ReadonlyArray<GalleryRowFolderOption>;
  currentFolderId: string | null;
  onMove: (folderId: string | null) => void;
  onRename: () => void;
  onRemove: () => void;
}

/**
 * The kebab menu: move to folder, rename, and remove, collapsed behind one
 * trigger. The menu itself renders through `Portal`, positioned against the
 * trigger by `useFloatingPosition` — see `FilterBar` for why a
 * `position: absolute` child stopped being safe once this sat inside a
 * scrolling gallery.
 */
const GalleryRowMenu = ({
  name,
  folderOptions,
  currentFolderId,
  onMove,
  onRename,
  onRemove,
}: GalleryRowMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const { triggerRef, menuRef } = useDismissableMenu(isOpen, () =>
    setIsOpen(false),
  );
  const position = useFloatingPosition(isOpen, triggerRef, menuRef, 'end');

  return (
    <MenuWrapper ref={triggerRef}>
      <MenuTrigger
        type="button"
        variant="ghost"
        size="sm"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`More actions for ${name}`}
        onClick={() => setIsOpen(current => !current)}
      >
        <Icon name="more" size="1.25rem" />
      </MenuTrigger>
      {isOpen && (
        <Portal>
          <Menu
            ref={menuRef}
            id={menuId}
            role="group"
            aria-label={`Actions for ${name}`}
            style={
              position
                ? { top: `${position.top}px`, left: `${position.left}px` }
                : undefined
            }
          >
            <MenuLabel>Move to folder</MenuLabel>
            <MenuItem
              type="button"
              aria-pressed={currentFolderId === null}
              onClick={() => {
                onMove(null);
                setIsOpen(false);
              }}
            >
              No folder
            </MenuItem>
            {folderOptions.map(folder => (
              <MenuItem
                key={folder.id}
                type="button"
                aria-pressed={currentFolderId === folder.id}
                onClick={() => {
                  onMove(folder.id);
                  setIsOpen(false);
                }}
              >
                {folder.name}
              </MenuItem>
            ))}
            <MenuDivider />
            <MenuItem
              type="button"
              onClick={() => {
                onRename();
                setIsOpen(false);
              }}
            >
              Rename
            </MenuItem>
            <MenuItem
              type="button"
              $isDanger
              onClick={() => {
                onRemove();
                setIsOpen(false);
              }}
            >
              Remove
            </MenuItem>
          </Menu>
        </Portal>
      )}
    </MenuWrapper>
  );
};
