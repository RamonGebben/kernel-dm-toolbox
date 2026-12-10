import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Footer } from '~/molecules/GalleryRow/components/Footer';

const meta = {
  title: 'Molecules/GalleryRow/Footer',
  component: Footer,
  args: {
    children: 'Footer',
  },
} satisfies Meta<typeof Footer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
