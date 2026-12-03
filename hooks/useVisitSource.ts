'use client';

import { useEffect } from 'react';
import { parseSource, SOURCE_KEY, type VisitSource } from '@/lib/forms/source';

/**
 * On the first page view of a visit, keeps where it came from (lib/forms/source.ts) in
 * sessionStorage, so the inquiry form can send it with the visitor's message.
 */
export function useVisitSource() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SOURCE_KEY)) return;
      sessionStorage.setItem(SOURCE_KEY, JSON.stringify(parseSource(location.href, document.referrer)));
    } catch {
      // Storage blocked (a private window, site data off): the inquiry goes without its source
    }
  }, []);
}

/** The visit's source, or {} when none was kept. */
export function readVisitSource(): VisitSource {
  try {
    const raw = sessionStorage.getItem(SOURCE_KEY);
    return raw ? (JSON.parse(raw) as VisitSource) : {};
  } catch {
    return {};
  }
}
