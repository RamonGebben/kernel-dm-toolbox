import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MenuTrigger } from '~/molecules/GalleryRow/components/MenuTrigger';

const meta = {
  title: 'Molecules/GalleryRow/MenuTrigger',
  component: MenuTrigger,
  args: {
    children: 'Menu Trigger',
  },
} satisfies Meta<typeof MenuTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
