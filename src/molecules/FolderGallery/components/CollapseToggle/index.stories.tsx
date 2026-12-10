import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CollapseToggle } from '~/molecules/FolderGallery/components/CollapseToggle';

const meta = {
  title: 'Molecules/FolderGallery/CollapseToggle',
  component: CollapseToggle,
  args: {
    children: 'Collapse Toggle',
  },
} satisfies Meta<typeof CollapseToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
