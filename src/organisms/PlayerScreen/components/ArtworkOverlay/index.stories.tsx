import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ArtworkOverlay } from '~/organisms/PlayerScreen/components/ArtworkOverlay';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

const grubnak = {
  id: 'a1',
  name: 'Grubnak the Bold',
  fileUrl: buildPlaceholderArtworkUrl(600, 800),
};

const tavern = {
  id: 'a2',
  name: 'The Yawning Portal',
  fileUrl: buildPlaceholderArtworkUrl(1600, 900),
};

/**
 * Drive `artwork` from the controls to see it rise in, crossfade between
 * pieces, and sink away when set back to none.
 */
const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay',
  component: ArtworkOverlay,
  args: { artwork: grubnak },
  argTypes: {
    artwork: {
      control: 'select',
      options: ['none', 'portrait', 'landscape'],
      mapping: { none: null, portrait: grubnak, landscape: tavern },
    },
  },
  parameters: { layout: 'fullscreen' },
  decorators: [
    Story => (
      <div style={{ position: 'relative', height: '100dvh' }}>
        <p>The map or tracker the table was looking at.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ArtworkOverlay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Portrait: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Both start transparent and fade in, so wait out the entrance.
    await waitFor(() =>
      expect(
        canvas.getByRole('dialog', { name: 'Artwork: Grubnak the Bold' }),
      ).toBeVisible(),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole('img', { name: 'Grubnak the Bold' }),
      ).toBeVisible(),
    );
  },
};

export const Landscape: Story = { args: { artwork: tavern } };

export const NothingShown: Story = {
  args: { artwork: null },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('dialog')).toBeNull();
  },
};
