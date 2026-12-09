import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { JsonTextArea } from '~/organisms/NewCreatureWizard/components/JsonImportPanel/components/JsonTextArea';

const meta = {
  title: 'Organisms/NewCreatureWizard/JsonImportPanel/JsonTextArea',
  component: JsonTextArea,
  args: {
    'aria-label': 'Creature JSON',
    placeholder: '{ "name": "Cinder Hound" }',
  },
} satisfies Meta<typeof JsonTextArea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
