import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Toolbar } from '~/molecules/FolderGallery/components/Toolbar';

const meta = {
  title: 'Molecules/FolderGallery/Toolbar',
  component: Toolbar,
  args: {
    children: 'Toolbar',
  },
} satisfies Meta<typeof Toolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
