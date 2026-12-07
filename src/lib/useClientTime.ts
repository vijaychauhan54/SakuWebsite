"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void): () => void {
  const id = setInterval(callback, 60_000);
  return () => clearInterval(id);
}

function getSnapshot(): number {
  return Math.floor(Date.now() / 60_000);
}

function getServerSnapshot(): number {
  return 0;
}

/**
 * Returns the current client epoch minute (or 0 during SSR/prerender),
 * keeping Client Components pure during Next.js prerendering.
 */
export function useClientMinute(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
