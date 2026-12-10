import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CardCaption } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardCaption';

const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay/ArtworkCard/CardCaption',
  component: CardCaption,
  args: { children: 'Grubnak the Bold' },
} satisfies Meta<typeof CardCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
