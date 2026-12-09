/**
 * Copies text to the system clipboard, falling back to a temporary off-screen
 * `<textarea>` with `execCommand('copy')` when `navigator.clipboard` is
 * unavailable (for example over plain HTTP on a local network).
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy selection fallback below.
    }
  }

  if (typeof document === 'undefined') return false;

  const previousFocus = document.activeElement as
    { focus?: () => void } | null | undefined;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
    if (typeof previousFocus?.focus === 'function') {
      previousFocus.focus();
    }
  }
};
