import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Row } from '~/molecules/GalleryRow/components/Row';

const meta = {
  title: 'Molecules/GalleryRow/Row',
  component: Row,
  args: {
    $isHighlighted: false,
    children: 'Row',
  },
} satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
