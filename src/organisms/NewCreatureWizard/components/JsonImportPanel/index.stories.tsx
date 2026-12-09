import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { JsonImportPanel } from '~/organisms/NewCreatureWizard/components/JsonImportPanel';
import {
  CREATURE_AI_PROMPT,
  CREATURE_JSON_TEMPLATE,
} from '~/content/creatureJsonTemplate';

const meta = {
  title: 'Organisms/NewCreatureWizard/JsonImportPanel',
  component: JsonImportPanel,
  args: {
    jsonText: '',
    error: null,
    copyStatus: 'idle',
    isTemplateVisible: false,
    templateText: CREATURE_AI_PROMPT,
    onJsonTextChange: fn(),
    onImport: fn(),
    onCopyTemplate: fn(),
    onToggleTemplate: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof JsonImportPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Copy AI prompt & template' }),
    );
    await expect(args.onCopyTemplate).toHaveBeenCalled();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Import & Review' }),
    );
    await expect(args.onImport).toHaveBeenCalled();
  },
};

export const CopiedTemplate: Story = {
  args: {
    copyStatus: 'copied',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('button', { name: 'Copied prompt & template' }),
    ).toBeVisible();
  },
};

export const TemplatePreviewOpen: Story = {
  args: {
    isTemplateVisible: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByLabelText('AI prompt & JSON template'),
    ).toBeVisible();
  },
};

export const ClipboardUnavailable: Story = {
  args: {
    copyStatus: 'failed',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('alert')).toHaveTextContent(
      /Clipboard access is unavailable/,
    );
    await expect(
      canvas.getByLabelText('AI prompt & JSON template'),
    ).toBeVisible();
  },
};

export const WithValidationError: Story = {
  args: {
    jsonText: '{ "name": "" }',
    error: 'name: Too small: expected string to have >=1 characters',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('alert')).toHaveTextContent(/name:/);
  },
};

export const ReadyToImport: Story = {
  args: {
    jsonText: JSON.stringify(CREATURE_JSON_TEMPLATE, null, 2),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByLabelText('Creature JSON')).toHaveValue(
      JSON.stringify(CREATURE_JSON_TEMPLATE, null, 2),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Import & Review' }),
    );
    await expect(args.onImport).toHaveBeenCalled();
  },
};
