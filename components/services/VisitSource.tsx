'use client';

import { useVisitSource } from '@/hooks/useVisitSource';

/** Records where the visit came from (hooks/useVisitSource.ts); renders nothing. */
export function VisitSource() {
  useVisitSource();
  return null;
}
