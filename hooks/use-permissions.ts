"use client";

import { useSyncExternalStore } from "react";
import { getStoredUser } from "@/lib/auth/session";

const EMPTY: string[] = [];
let snapshot: string[] = EMPTY;

function sameList(a: string[], b: string[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

// The cookie is the only permission source in the browser, so the store never notifies.
// Snapshot identity is kept stable, otherwise useSyncExternalStore re-renders in a loop.
function getSnapshot() {
  const next = getStoredUser()?.permissions ?? EMPTY;
  if (next !== snapshot && !sameList(next, snapshot)) {
    snapshot = next;
  }
  return snapshot;
}

/** Permissions of the logged-in user, available after hydration. */
export function usePermissions(): string[] {
  return useSyncExternalStore(
    () => () => {},
    getSnapshot,
    () => EMPTY,
  );
}