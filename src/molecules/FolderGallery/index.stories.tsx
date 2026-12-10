import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { FolderGallery } from '~/molecules/FolderGallery';

interface Item {
  id: string;
  name: string;
}

const meta = {
  title: 'Molecules/FolderGallery',
  component: FolderGallery<Item>,
  args: {
    isPending: false,
    folders: [
      { id: 'f1', name: 'Dungeons', items: [{ id: 'a', name: 'Crypt' }] },
    ],
    unfiledItems: [{ id: 'b', name: 'Tavern' }],
    isUploading: false,
    uploadError: null,
    accept: '.png',
    copy: {
      uploadLabel: 'Upload file',
      uploadInputLabel: 'Upload a file',
      loadingLabel: 'Loading files',
      emptyTitle: 'Nothing yet',
      emptyDescription: 'Upload something to get started.',
    },
    renderItem: (item: Item) => <span>{item.name}</span>,
    onUpload: fn(),
    onCreateFolder: fn(),
    onRenameFolder: fn(),
    onDeleteFolder: fn(),
  },
} satisfies Meta<typeof FolderGallery<Item>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loaded: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('heading', { name: /Dungeons/ }),
    ).toBeVisible();
    await expect(canvas.getByText('Crypt')).toBeVisible();
    await expect(
      canvas.getByRole('heading', { name: 'Unfiled' }),
    ).toBeVisible();
  },
};

export const WithHeader: Story = {
  args: { header: <p>Something pinned above the list</p> },
};

export const Pending: Story = {
  args: { isPending: true },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText('Loading files'),
    ).toBeVisible();
  },
};

export const Empty: Story = {
  args: { folders: [], unfiledItems: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Nothing yet')).toBeVisible();
  },
};

export const Uploading: Story = {
  args: { isUploading: true },
};

export const UploadFailed: Story = {
  args: { uploadError: 'File is larger than the 50MB upload limit.' },
};

export const CollapsingAFolder: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Dungeons (1)' }));

    await expect(canvas.queryByText('Crypt')).toBeNull();
  },
};

export const CreatingAFolder: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(
      canvas.getByRole('textbox', { name: 'New folder name' }),
      'Towns{Enter}',
    );

    await expect(args.onCreateFolder).toHaveBeenCalledWith('Towns');
  },
};
