'use client';

import { useId } from 'react';
import { Button } from '~/atoms/Button';
import { Cluster } from '~/atoms/Cluster';
import { ErrorNote } from '~/atoms/ErrorNote';
import { FieldLabel } from '~/atoms/FieldLabel';
import { MutedNote } from '~/atoms/MutedNote';
import { Stack } from '~/atoms/Stack';
import { JsonTextArea } from '~/organisms/NewCreatureWizard/components/JsonImportPanel/components/JsonTextArea';

export type CopyTemplateStatus = 'idle' | 'copied' | 'failed';

export interface JsonImportPanelProps {
  jsonText: string;
  error: string | null;
  copyStatus: CopyTemplateStatus;
  isTemplateVisible: boolean;
  templateText: string;
  onJsonTextChange: (value: string) => void;
  onImport: () => void;
  onCopyTemplate: () => void;
  onToggleTemplate: () => void;
  onCancel: () => void;
}

/**
 * Step 1 alternative in the "New Creature" wizard: copy a ready-to-paste AI
 * prompt + JSON template, then paste the AI's JSON output to pre-fill the
 * creature form for review.
 */
export const JsonImportPanel = ({
  jsonText,
  error,
  copyStatus,
  isTemplateVisible,
  templateText,
  onJsonTextChange,
  onImport,
  onCopyTemplate,
  onToggleTemplate,
  onCancel,
}: JsonImportPanelProps) => {
  const errorId = useId();

  return (
    <Stack $gap="s">
      <MutedNote>
        Copy the prompt and template for any AI agent, then paste the generated
        JSON below to pre-fill the creature form.
      </MutedNote>

      <Cluster>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCopyTemplate}
        >
          {copyStatus === 'copied'
            ? 'Copied prompt & template'
            : 'Copy AI prompt & template'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleTemplate}
        >
          {isTemplateVisible ? 'Hide template' : 'Preview template'}
        </Button>
      </Cluster>

      {copyStatus === 'failed' && (
        <ErrorNote role="alert">
          Clipboard access is unavailable here — copy the template below
          manually.
        </ErrorNote>
      )}

      {isTemplateVisible && (
        <Stack $gap="xs">
          <FieldLabel htmlFor="creature-json-template-preview">
            AI prompt &amp; JSON template
          </FieldLabel>
          <JsonTextArea
            id="creature-json-template-preview"
            value={templateText}
            readOnly
            onFocus={event => event.currentTarget.select()}
          />
        </Stack>
      )}

      <Stack $gap="xs">
        <FieldLabel htmlFor="creature-json-import">Creature JSON</FieldLabel>
        <JsonTextArea
          id="creature-json-import"
          value={jsonText}
          placeholder='{ "name": "Cinder Hound", "challengeRating": 3, ... }'
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={event => onJsonTextChange(event.target.value)}
        />
      </Stack>

      {error && (
        <ErrorNote id={errorId} role="alert">
          {error}
        </ErrorNote>
      )}

      <Cluster>
        <Button type="button" size="sm" onClick={onImport}>
          Import &amp; Review
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </Cluster>
    </Stack>
  );
};
