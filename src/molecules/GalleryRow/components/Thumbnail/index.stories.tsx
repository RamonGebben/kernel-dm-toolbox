import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Thumbnail } from '~/molecules/GalleryRow/components/Thumbnail';
import { buildPlaceholderArtworkUrl } from '~/utils/buildPlaceholderArtworkUrl';

const meta = {
  title: 'Molecules/GalleryRow/Thumbnail',
  component: Thumbnail,
  args: { src: buildPlaceholderArtworkUrl(400, 300), alt: 'A preview' },
} satisfies Meta<typeof Thumbnail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
