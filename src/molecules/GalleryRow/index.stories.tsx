import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { Button } from '~/atoms/Button';
import { GalleryRow } from '~/molecules/GalleryRow';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

const meta = {
  title: 'Molecules/GalleryRow',
  component: GalleryRow,
  args: {
    name: 'Grubnak the Bold',
    nameLabel: 'Artwork name',
    meta: 'Image',
    action: (
      <Button variant="secondary" size="sm">
        Show
      </Button>
    ),
    isHighlighted: false,
    folderOptions: [
      { id: 'f1', name: 'NPCs' },
      { id: 'f2', name: 'Places' },
    ],
    currentFolderId: null,
    onRename: fn(),
    onMove: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof GalleryRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Grubnak the Bold')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Show' })).toBeVisible();
  },
};

export const WithThumbnail: Story = {
  args: { thumbnailUrl: buildPlaceholderArtworkUrl(400, 300) },
  play: async ({ canvasElement }) => {
    // Decorative: the name beside it already says what it is.
    await expect(canvasElement.querySelector('img')).toHaveAttribute('alt', '');
  },
};

export const WithoutMeta: Story = {
  args: { meta: undefined },
};

export const Highlighted: Story = {
  args: { isHighlighted: true },
};

export const Renaming: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'More actions for Grubnak the Bold' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Rename' }));

    const input = canvas.getByRole('textbox', { name: 'Artwork name' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Grubnak the Bald{Enter}');

    await expect(args.onRename).toHaveBeenCalledWith('Grubnak the Bald');
  },
};

export const MovingToAFolder: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'More actions for Grubnak the Bold' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'NPCs' }));

    await expect(args.onMove).toHaveBeenCalledWith('f1');
  },
};
