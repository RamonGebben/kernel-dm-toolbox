import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SectionTitle } from '~/molecules/FolderGallery/components/SectionTitle';

const meta = {
  title: 'Molecules/FolderGallery/SectionTitle',
  component: SectionTitle,
  args: {
    children: 'Section Title',
  },
} satisfies Meta<typeof SectionTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
