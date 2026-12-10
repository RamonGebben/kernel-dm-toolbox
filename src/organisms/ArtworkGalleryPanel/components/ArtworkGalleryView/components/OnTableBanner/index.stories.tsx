import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OnTableBanner } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView/components/OnTableBanner';

const meta = {
  title: 'Organisms/ArtworkGalleryPanel/ArtworkGalleryView/OnTableBanner',
  component: OnTableBanner,
  args: { $isShowing: true, children: 'On the table' },
} satisfies Meta<typeof OnTableBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Showing: Story = {};

export const NothingShown: Story = { args: { $isShowing: false } };
