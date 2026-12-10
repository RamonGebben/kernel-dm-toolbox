import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { HiddenFileInput } from '~/molecules/FolderGallery/components/HiddenFileInput';

const meta = {
  title: 'Molecules/FolderGallery/HiddenFileInput',
  component: HiddenFileInput,
  args: {
    'aria-label': 'Hidden File Input',
  },
} satisfies Meta<typeof HiddenFileInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
