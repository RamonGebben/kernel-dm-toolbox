import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OnTableName } from '~/organisms/ArtworkGalleryPanel/components/ArtworkGalleryView/components/OnTableName';

const meta = {
  title: 'Organisms/ArtworkGalleryPanel/ArtworkGalleryView/OnTableName',
  component: OnTableName,
  args: { children: 'Grubnak the Bold, Warlord of the Sunless Deep' },
} satisfies Meta<typeof OnTableName>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
