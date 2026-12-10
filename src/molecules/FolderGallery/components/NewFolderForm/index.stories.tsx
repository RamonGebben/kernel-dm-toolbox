import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NewFolderForm } from '~/molecules/FolderGallery/components/NewFolderForm';

const meta = {
  title: 'Molecules/FolderGallery/NewFolderForm',
  component: NewFolderForm,
  args: {
    children: 'New Folder Form',
  },
} satisfies Meta<typeof NewFolderForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
