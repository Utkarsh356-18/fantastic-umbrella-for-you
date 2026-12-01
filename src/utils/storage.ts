import { useEffect, useState } from 'react';

const LEGACY_PREFIX = 'kineta_v1_';
export const STORE_STORAGE_KEY = 'kineta_store_v2';

export function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(LEGACY_PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStoredJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEGACY_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function hasLegacyStoredKey(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(LEGACY_PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function readRawStoreV2<T>(): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeRawStoreV2<T>(value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function usePersistedState<T>(
  key: string,
  defaultValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => readStoredJson(key, defaultValue));

  useEffect(() => {
    writeStoredJson(key, state);
  }, [key, state]);

  return [state, setState];
}

export function clearAllPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith(LEGACY_PREFIX) || k === STORE_STORAGE_KEY)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore errors
  }
}
