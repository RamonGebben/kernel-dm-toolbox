import type { Meta as StoryMeta, StoryObj } from '@storybook/nextjs-vite';
import { Meta } from '~/molecules/GalleryRow/components/Meta';

const meta = {
  title: 'Molecules/GalleryRow/Meta',
  component: Meta,
  args: {
    children: 'Meta',
  },
} satisfies StoryMeta<typeof Meta>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
