import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Backdrop } from '~/organisms/PlayerScreen/components/ArtworkOverlay/components/Backdrop';

const meta = {
  title: 'Organisms/PlayerScreen/ArtworkOverlay/Backdrop',
  component: Backdrop,
  args: { $isClosing: false, children: 'Artwork goes here' },
  decorators: [
    Story => (
      <div style={{ position: 'relative', height: '20rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Backdrop>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Opening: Story = {};

export const Closing: Story = { args: { $isClosing: true } };
