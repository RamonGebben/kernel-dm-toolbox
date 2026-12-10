import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Sections } from '~/molecules/FolderGallery/components/Sections';

const meta = {
  title: 'Molecules/FolderGallery/Sections',
  component: Sections,
  args: {
    children: 'Sections',
  },
} satisfies Meta<typeof Sections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
