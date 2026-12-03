'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface EscKeyHandlerProps {
  returnPath: string;
}

/**
 * Esc Key Handler Component
 * Listens for Escape key and navigates to specified path
 * Used in detail pages to return to list views. Not while a form field has focus (Esc there
 * closes a select or clears a search, and leaving would lose what was typed).
 */
export function EscKeyHandler({ returnPath }: EscKeyHandlerProps) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        router.push(returnPath);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, returnPath]);

  return null;
}
