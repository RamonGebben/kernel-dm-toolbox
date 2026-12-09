'use client';

import { Modal } from '~/atoms/Modal';
import { Button } from '~/atoms/Button';
import { Tabs, type TabOption } from '~/atoms/Tabs';
import {
  CustomCreatureForm,
  type CustomCreatureFormValues,
} from '~/molecules/CustomCreatureForm';
import { BasePicker } from '~/organisms/NewCreatureWizard/components/BasePicker';
import {
  JsonImportPanel,
  type CopyTemplateStatus,
} from '~/organisms/NewCreatureWizard/components/JsonImportPanel';
import type { CreatureSummary } from '~/organisms/CreatureLibrary/components/CreatureLibraryView';
import type {
  BaseSelection,
  StartTab,
  WizardStep,
} from '~/organisms/NewCreatureWizard/hooks/useNewCreatureWizard';
import { Stack } from '~/atoms/Stack';
import { Skeleton } from '~/atoms/Skeleton';

const START_TAB_OPTIONS: ReadonlyArray<TabOption<StartTab>> = [
  { value: 'base', label: 'Blank or Copy' },
  { value: 'json', label: 'Import JSON' },
];

export interface NewCreatureWizardViewProps {
  isOpen: boolean;
  step: WizardStep;
  startTab: StartTab;
  search: string;
  creatures: ReadonlyArray<CreatureSummary>;
  isBasePickerPending: boolean;
  isBasePending: boolean;
  initialValues: CustomCreatureFormValues | null;
  /** Identifies the base creature by identity (source + slug/id/revision), not
   * by name — see `useNewCreatureWizard`. Used to force `CustomCreatureForm`
   * to remount when the base changes. */
  baseKey: string;
  isSaving: boolean;
  jsonText: string;
  jsonError: string | null;
  copyStatus: CopyTemplateStatus;
  isTemplateVisible: boolean;
  templateText: string;
  onStartTabChange: (tab: StartTab) => void;
  onSearchChange: (search: string) => void;
  onChooseBase: (selection: BaseSelection) => void;
  onJsonTextChange: (value: string) => void;
  onImportJson: () => void;
  onCopyTemplate: () => void;
  onToggleTemplate: () => void;
  onBackToPickBase: () => void;
  onSubmit: (values: CustomCreatureFormValues) => void;
  onClose: () => void;
}

/**
 * Presentational: every state (picking a base, importing JSON, waiting on a
 * copy source to load, filling in the form) is reachable from a story because
 * nothing here fetches.
 */
export const NewCreatureWizardView = ({
  isOpen,
  step,
  startTab,
  search,
  creatures,
  isBasePickerPending,
  isBasePending,
  initialValues,
  baseKey,
  isSaving,
  jsonText,
  jsonError,
  copyStatus,
  isTemplateVisible,
  templateText,
  onStartTabChange,
  onSearchChange,
  onChooseBase,
  onJsonTextChange,
  onImportJson,
  onCopyTemplate,
  onToggleTemplate,
  onBackToPickBase,
  onSubmit,
  onClose,
}: NewCreatureWizardViewProps) => (
  <Modal
    title="New Creature"
    isOpen={isOpen}
    onClose={onClose}
    size={step === 'form' ? 'wide' : 'default'}
  >
    {step === 'pick-base' && (
      <Stack $gap="s">
        <Tabs
          options={START_TAB_OPTIONS}
          value={startTab}
          onChange={onStartTabChange}
          label="Creation method"
        />

        {startTab === 'base' ? (
          <BasePicker
            search={search}
            onSearchChange={onSearchChange}
            creatures={creatures}
            isPending={isBasePickerPending}
            onChoose={onChooseBase}
          />
        ) : (
          <JsonImportPanel
            jsonText={jsonText}
            error={jsonError}
            copyStatus={copyStatus}
            isTemplateVisible={isTemplateVisible}
            templateText={templateText}
            onJsonTextChange={onJsonTextChange}
            onImport={onImportJson}
            onCopyTemplate={onCopyTemplate}
            onToggleTemplate={onToggleTemplate}
            onCancel={onClose}
          />
        )}
      </Stack>
    )}

    {step === 'form' && (
      <Stack $gap="s">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBackToPickBase}
        >
          ← Back
        </Button>

        {isBasePending || !initialValues ? (
          <Skeleton $height="12rem" aria-label="Loading creature to copy" />
        ) : (
          <CustomCreatureForm
            key={baseKey}
            initialValues={initialValues}
            isSaving={isSaving}
            submitLabel="Create Creature"
            onSubmit={onSubmit}
            onCancel={onClose}
          />
        )}
      </Stack>
    )}
  </Modal>
);
