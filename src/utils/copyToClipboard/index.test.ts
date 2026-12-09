import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyToClipboard } from '~/utils/copyToClipboard';

describe('copyToClipboard', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    const copied = await copyToClipboard('hello');

    expect(copied).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('returns false when neither clipboard API nor document is available', async () => {
    vi.stubGlobal('navigator', {});

    const copied = await copyToClipboard('hello');

    expect(copied).toBe(false);
  });

  it('falls back to document.execCommand when navigator.clipboard rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    const textarea = {
      value: '',
      style: { position: '', opacity: '' },
      setAttribute: vi.fn(),
      select: vi.fn(),
    };
    const appendChild = vi.fn();
    const removeChild = vi.fn();
    const execCommand = vi.fn().mockReturnValue(true);
    const restoreFocus = vi.fn();

    vi.stubGlobal('document', {
      activeElement: { focus: restoreFocus },
      createElement: vi.fn().mockReturnValue(textarea),
      body: { appendChild, removeChild },
      execCommand,
    });

    const copied = await copyToClipboard('template text');

    expect(copied).toBe(true);
    expect(textarea.value).toBe('template text');
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(removeChild).toHaveBeenCalledWith(textarea);
    expect(restoreFocus).toHaveBeenCalled();
  });
});
