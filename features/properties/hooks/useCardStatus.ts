"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Shared Saved/Compare status for ALL PropertyCards.
 *
 * Pehle har card apne mount par /api/favorites aur /api/compare call karta tha,
 * yani 12 cards = 24 API calls. Ab poori app me sirf 1 baar (2 calls total)
 * fetch hota hai, aur result sab cards share karte hain.
 */

type CardStatus = {
  saved: ReadonlySet<string>;
  compared: ReadonlySet<string>;
};

const EMPTY: CardStatus = { saved: new Set(), compared: new Set() };

// Itne ms tak dobara fetch nahi hoga (login/logout ke baad jaldi refresh ho jaye)
const TTL_MS = 15000;

let state: CardStatus = EMPTY;
let inflight: Promise<void> | null = null;
let lastFetchAt = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CardStatus {
  return state;
}

function getServerSnapshot(): CardStatus {
  return EMPTY;
}

async function load(): Promise<void> {
  if (inflight) return inflight;
  if (lastFetchAt && Date.now() - lastFetchAt < TTL_MS) return;

  inflight = (async () => {
    try {
      const [favRes, compRes] = await Promise.all([
        fetch("/api/favorites"),
        fetch("/api/compare"),
      ]);

      // Logged out user: silently empty rakho
      if (favRes.status === 401) {
        state = EMPTY;
        return;
      }

      const saved = new Set<string>();
      const compared = new Set<string>();

      const favData = await favRes.json();
      if (favData.success) {
        for (const f of favData.data.favorites as Array<{
          propertyId?: { _id?: unknown };
        }>) {
          const id = f.propertyId?._id;
          if (id) saved.add(String(id));
        }
      }

      const compData = await compRes.json();
      if (compData.success) {
        for (const p of compData.data.properties as Array<{ _id?: unknown }>) {
          if (p?._id) compared.add(String(p._id));
        }
      }

      state = { saved, compared };
    } catch {
      // Non-logged-in ya network error: silent
    } finally {
      lastFetchAt = Date.now();
      inflight = null;
      emit();
    }
  })();

  return inflight;
}

/** Optimistic update ke liye (toggle click par foran UI badalta hai) */
export function setSaved(id: string, value: boolean) {
  const next = new Set(state.saved);
  if (value) next.add(id);
  else next.delete(id);
  state = { ...state, saved: next };
  emit();
}

export function setCompared(id: string, value: boolean) {
  const next = new Set(state.compared);
  if (value) next.add(id);
  else next.delete(id);
  state = { ...state, compared: next };
  emit();
}

export function useCardStatus(propertyId: string) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    void load();
  }, []);

  return {
    isSaved: snap.saved.has(propertyId),
    isCompare: snap.compared.has(propertyId),
  };
}