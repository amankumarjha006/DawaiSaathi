import { useEffect, useRef } from 'react';

/**
 * Shared accessible dialog hook:
 * - Closes on Escape key
 * - Restores focus to the previously focused trigger when dismissed
 */
export function useDialogA11y(isOpen: boolean, onClose: () => void) {
  const prevFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    prevFocusedRef.current = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      prevFocusedRef.current?.focus?.();
    };
  }, [isOpen, onClose]);
}
