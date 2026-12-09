'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '~/trpc/react';
import {
  emptyCustomCreatureForm,
  toCreateCustomCreatureInput,
  type CustomCreatureFormValues,
} from '~/molecules/CustomCreatureForm';
import { toCustomCreatureFormValues } from '~/molecules/CustomCreatureForm/toCustomCreatureFormValues';
import { CREATURE_AI_PROMPT } from '~/content/creatureJsonTemplate';
import { parseCreatureJson } from '~/utils/parseCreatureJson';
import { copyToClipboard } from '~/utils/copyToClipboard';
import type { CopyTemplateStatus } from '~/organisms/NewCreatureWizard/components/JsonImportPanel';

export type BaseSelection =
  | { kind: 'blank' }
  | { kind: 'library'; slug: string }
  | { kind: 'custom'; id: string }
  | { kind: 'json'; values: CustomCreatureFormValues; revision: number };

export type WizardStep = 'pick-base' | 'form';
export type StartTab = 'base' | 'json';

interface UseNewCreatureWizardArgs {
  onCreated: (id: string) => void;
}

/**
 * Identifies which base creature the form is currently seeded from — by
 * identity (source + slug/id/revision), not by name. `CustomCreatureForm` is
 * uncontrolled and only re-seeds its draft when React remounts it, so a key
 * derived from `name` alone would fail to remount (and leave the form showing
 * stale data) when two different base creatures or JSON imports happen to
 * share a name.
 */
export const resolveBaseKey = (base: BaseSelection): string => {
  if (base.kind === 'blank') return 'blank';
  if (base.kind === 'library') return `library:${base.slug}`;
  if (base.kind === 'custom') return `custom:${base.id}`;
  return `json:${base.revision}`;
};

type LibraryBaseData = Parameters<typeof toCustomCreatureFormValues>[0];

interface CustomBaseData {
  customCreature: Omit<LibraryBaseData['creature'], 'slug'> & { id: string };
  traits: LibraryBaseData['traits'];
  actions: LibraryBaseData['actions'];
}

export const resolveInitialValues = (
  base: BaseSelection,
  libraryData: LibraryBaseData | null | undefined,
  customData: CustomBaseData | null | undefined,
): CustomCreatureFormValues | null => {
  if (base.kind === 'blank') return emptyCustomCreatureForm;
  if (base.kind === 'json') return base.values;
  if (base.kind === 'library') {
    return libraryData ? toCustomCreatureFormValues(libraryData) : null;
  }
  return customData
    ? toCustomCreatureFormValues({
        creature: {
          ...customData.customCreature,
          slug: customData.customCreature.id,
        },
        traits: customData.traits,
        actions: customData.actions,
      })
    : null;
};

export const useNewCreatureWizard = ({
  onCreated,
}: UseNewCreatureWizardArgs) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<WizardStep>('pick-base');
  const [startTab, setStartTab] = useState<StartTab>('base');
  const [search, setSearch] = useState('');
  const [base, setBase] = useState<BaseSelection>({ kind: 'blank' });
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonRevision, setJsonRevision] = useState(0);
  const [copyStatus, setCopyStatus] = useState<CopyTemplateStatus>('idle');
  const [isTemplateVisible, setIsTemplateVisible] = useState(false);

  useEffect(() => {
    if (copyStatus !== 'copied') return;

    const timer = setTimeout(() => setCopyStatus('idle'), 2500);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const basePicker = useQuery(
    trpc.library.listCreatures.queryOptions({ search, source: 'all' }),
  );

  const libraryBase = useQuery({
    ...trpc.library.getCreatureRaw.queryOptions({
      slug: base.kind === 'library' ? base.slug : '',
    }),
    enabled: base.kind === 'library',
  });

  const customBase = useQuery({
    ...trpc.customCreatures.getRaw.queryOptions({
      id: base.kind === 'custom' ? base.id : '',
    }),
    enabled: base.kind === 'custom',
  });

  const create = useMutation(
    trpc.customCreatures.create.mutationOptions({
      onSuccess: async created => {
        await queryClient.invalidateQueries({
          queryKey: trpc.library.listCreatures.queryKey(),
        });
        onCreated(created.id);
        reset();
      },
    }),
  );

  const reset = () => {
    setStep('pick-base');
    setStartTab('base');
    setSearch('');
    setBase({ kind: 'blank' });
    setJsonText('');
    setJsonError(null);
    setCopyStatus('idle');
    setIsTemplateVisible(false);
  };

  const chooseBase = (next: BaseSelection) => {
    setBase(next);
    setStep('form');
  };

  const handleJsonTextChange = (next: string) => {
    setJsonText(next);
    if (jsonError) setJsonError(null);
  };

  const importJson = () => {
    const result = parseCreatureJson(jsonText);
    if (!result.ok) {
      setJsonError(result.error);
      return;
    }

    const nextRevision = jsonRevision + 1;
    setJsonRevision(nextRevision);
    setJsonError(null);
    setBase({ kind: 'json', values: result.values, revision: nextRevision });
    setStep('form');
  };

  const copyTemplate = async () => {
    const ok = await copyToClipboard(CREATURE_AI_PROMPT);
    setCopyStatus(ok ? 'copied' : 'failed');
    if (!ok) setIsTemplateVisible(true);
  };

  const isBasePending =
    (base.kind === 'library' && libraryBase.isPending) ||
    (base.kind === 'custom' && customBase.isPending);

  return {
    step,
    startTab,
    setStartTab,
    search,
    setSearch,
    creatures: basePicker.data ?? [],
    isBasePickerPending: basePicker.isPending,
    isBasePending,
    initialValues: resolveInitialValues(
      base,
      libraryBase.data,
      customBase.data,
    ),
    baseKey: resolveBaseKey(base),
    isSaving: create.isPending,
    jsonText,
    jsonError,
    copyStatus,
    isTemplateVisible,
    templateText: CREATURE_AI_PROMPT,
    chooseBase,
    onJsonTextChange: handleJsonTextChange,
    importJson,
    copyTemplate,
    toggleTemplate: () => setIsTemplateVisible(visible => !visible),
    backToPickBase: () => setStep('pick-base'),
    submit: (values: CustomCreatureFormValues) =>
      create.mutate(toCreateCustomCreatureInput(values)),
    reset,
  };
};
