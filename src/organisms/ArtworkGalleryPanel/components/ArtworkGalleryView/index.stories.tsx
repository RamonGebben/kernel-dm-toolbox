import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';
import { ArtworkGalleryView } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView';

const grubnak = {
  id: 'a1',
  name: 'Grubnak the Bold',
  fileUrl: buildPlaceholderArtworkUrl(600, 800),
};

const tavern = {
  id: 'a2',
  name: 'The Yawning Portal',
  fileUrl: buildPlaceholderArtworkUrl(600, 800),
};

const meta = {
  title: 'Organisms/ArtworkGalleryPanel/ArtworkGalleryView',
  component: ArtworkGalleryView,
  args: {
    isPending: false,
    folders: [{ id: 'f1', name: 'NPCs', artworks: [grubnak] }],
    unfiledArtworks: [tavern],
    isUploading: false,
    uploadError: null,
    displayedArtwork: null,
    onShow: fn(),
    onHide: fn(),
    onUpload: fn(),
    onCreateFolder: fn(),
    onRenameFolder: fn(),
    onDeleteFolder: fn(),
    onRenameArtwork: fn(),
    onMoveArtwork: fn(),
    onRemoveArtwork: fn(),
  },
} satisfies Meta<typeof ArtworkGalleryView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NothingShown: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByText('Nothing on the table right now.'),
    ).toBeVisible();
    await expect(canvas.getByText('Grubnak the Bold')).toBeVisible();
    await expect(canvas.getByText('The Yawning Portal')).toBeVisible();
  },
};

export const ShowingAPiece: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Show Grubnak the Bold on the table',
      }),
    );

    await expect(args.onShow).toHaveBeenCalledWith('a1');
  },
};

export const PieceOnTheTable: Story = {
  args: { displayedArtwork: grubnak },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const banner = canvas.getByRole('region', { name: 'On the table' });

    await expect(banner).toHaveTextContent('Grubnak the Bold');
    await expect(
      canvas.getByRole('button', {
        name: 'Hide Grubnak the Bold from the table',
      }),
    ).toBeVisible();
    // Every other piece can still be swapped in directly.
    await expect(
      canvas.getByRole('button', {
        name: 'Show The Yawning Portal on the table',
      }),
    ).toBeVisible();
  },
};

export const HidingFromTheBanner: Story = {
  args: { displayedArtwork: grubnak },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Hide from table' }),
    );

    await expect(args.onHide).toHaveBeenCalledOnce();
  },
};

export const HidingFromTheRow: Story = {
  args: { displayedArtwork: grubnak },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Hide Grubnak the Bold from the table',
      }),
    );

    await expect(args.onHide).toHaveBeenCalledOnce();
  },
};

export const LongNameOnTheTable: Story = {
  args: {
    displayedArtwork: {
      ...grubnak,
      name: 'Grubnak the Bold, Warlord of the Sunless Deep and Keeper of the Ninth Gate',
    },
  },
};

export const RemovingAPiece: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', {
        name: 'More actions for The Yawning Portal',
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await expect(args.onRemoveArtwork).toHaveBeenCalledWith('a2');
  },
};

export const Pending: Story = {
  args: { isPending: true, folders: [], unfiledArtworks: [] },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText('Loading artwork'),
    ).toBeVisible();
  },
};

export const Empty: Story = {
  args: { folders: [], unfiledArtworks: [] },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('No artwork yet'),
    ).toBeVisible();
  },
};

export const UploadFailed: Story = {
  args: {
    uploadError:
      '".webm" is not a supported image type. Use PNG, JPG, WEBP, GIF or AVIF.',
  },
};
