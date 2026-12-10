import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { ArtworkCard } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay/ArtworkCard',
  component: ArtworkCard,
  args: {
    fileUrl: buildPlaceholderArtworkUrl(600, 800),
    motion: 'rise',
  },
  argTypes: {
    motion: { control: 'select', options: ['rise', 'fade', 'leave', 'close'] },
  },
  decorators: [
    Story => (
      <div style={{ containerType: 'size', height: '30rem', display: 'grid' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ArtworkCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Portrait: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('img')).toBeInTheDocument();
    await expect(canvas.getByRole('figure').textContent).toBe('');
  },
};

export const Landscape: Story = {
  args: {
    fileUrl: buildPlaceholderArtworkUrl(1600, 900),
  },
};

export const BrokenImage: Story = {
  args: { fileUrl: '/api/artwork/missing/file' },
};
