import { describe, expect, it } from 'vitest';
import {
  resolveBaseKey,
  resolveInitialValues,
} from '~/organisms/NewCreatureWizard/hooks/useNewCreatureWizard';
import { emptyCustomCreatureForm } from '~/molecules/CustomCreatureForm';

describe('resolveBaseKey', () => {
  it('produces distinct keys for blank, library, custom, and each json revision', () => {
    expect(resolveBaseKey({ kind: 'blank' })).toBe('blank');
    expect(resolveBaseKey({ kind: 'library', slug: 'goblin' })).toBe(
      'library:goblin',
    );
    expect(resolveBaseKey({ kind: 'custom', id: 'abc' })).toBe('custom:abc');
    expect(
      resolveBaseKey({
        kind: 'json',
        values: emptyCustomCreatureForm,
        revision: 1,
      }),
    ).toBe('json:1');
    expect(
      resolveBaseKey({
        kind: 'json',
        values: emptyCustomCreatureForm,
        revision: 2,
      }),
    ).toBe('json:2');
  });
});

describe('resolveInitialValues', () => {
  it('returns empty form for blank and imported values for json', () => {
    expect(resolveInitialValues({ kind: 'blank' }, undefined, undefined)).toBe(
      emptyCustomCreatureForm,
    );

    const imported = { ...emptyCustomCreatureForm, name: 'Cinder Hound' };
    expect(
      resolveInitialValues(
        { kind: 'json', values: imported, revision: 1 },
        undefined,
        undefined,
      ),
    ).toBe(imported);
  });

  it('returns null while library or custom base data is still pending', () => {
    expect(
      resolveInitialValues(
        { kind: 'library', slug: 'goblin' },
        undefined,
        undefined,
      ),
    ).toBeNull();
    expect(
      resolveInitialValues({ kind: 'custom', id: 'abc' }, undefined, undefined),
    ).toBeNull();
  });
});
