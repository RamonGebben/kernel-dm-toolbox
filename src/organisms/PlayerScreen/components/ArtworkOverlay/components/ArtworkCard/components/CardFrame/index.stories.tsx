import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CardFrame } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/ArtworkCard/components/CardFrame';

const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay/ArtworkCard/CardFrame',
  component: CardFrame,
  args: { $motion: 'rise', $isReady: true, children: 'A framed piece' },
  argTypes: {
    $motion: { control: 'select', options: ['rise', 'fade', 'leave', 'close'] },
  },
} satisfies Meta<typeof CardFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rising: Story = {};

export const FadingIn: Story = { args: { $motion: 'fade' } };

export const NotReadyYet: Story = { args: { $isReady: false } };
