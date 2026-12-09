'use client';

import { NewCreatureWizardView } from '~/organisms/NewCreatureWizard/components/NewCreatureWizardView';
import { useNewCreatureWizard } from '~/organisms/NewCreatureWizard/hooks/useNewCreatureWizard';

interface NewCreatureWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}

/**
 * Connected boundary for the "New Creature" flow (issue #3): step 1 picks a
 * base (blank, library/custom creature to copy, or AI-generated JSON import),
 * step 2 is the structured form. Delegates every pixel to
 * `NewCreatureWizardView`.
 */
export const NewCreatureWizard = ({
  isOpen,
  onClose,
  onCreated,
}: NewCreatureWizardProps) => {
  const wizard = useNewCreatureWizard({ onCreated });

  const handleClose = () => {
    wizard.reset();
    onClose();
  };

  return (
    <NewCreatureWizardView
      isOpen={isOpen}
      step={wizard.step}
      startTab={wizard.startTab}
      search={wizard.search}
      creatures={wizard.creatures}
      isBasePickerPending={wizard.isBasePickerPending}
      isBasePending={wizard.isBasePending}
      initialValues={wizard.initialValues}
      baseKey={wizard.baseKey}
      isSaving={wizard.isSaving}
      jsonText={wizard.jsonText}
      jsonError={wizard.jsonError}
      copyStatus={wizard.copyStatus}
      isTemplateVisible={wizard.isTemplateVisible}
      templateText={wizard.templateText}
      onStartTabChange={wizard.setStartTab}
      onSearchChange={wizard.setSearch}
      onChooseBase={wizard.chooseBase}
      onJsonTextChange={wizard.onJsonTextChange}
      onImportJson={wizard.importJson}
      onCopyTemplate={wizard.copyTemplate}
      onToggleTemplate={wizard.toggleTemplate}
      onBackToPickBase={wizard.backToPickBase}
      onSubmit={wizard.submit}
      onClose={handleClose}
    />
  );
};
