import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CardImage } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardImage';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay/ArtworkCard/CardImage',
  component: CardImage,
  args: {
    src: buildPlaceholderArtworkUrl(1200, 800),
    alt: 'A landscape piece',
    $aspectRatio: 1.5,
  },
  decorators: [
    Story => (
      <div style={{ containerType: 'size', height: '20rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardImage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Landscape: Story = {};

export const Portrait: Story = {
  args: { src: buildPlaceholderArtworkUrl(600, 900), $aspectRatio: 600 / 900 },
};
