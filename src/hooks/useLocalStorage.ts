import { useState, useEffect } from 'react';

/* ───────────────────────── HOOK ───────────────────────── */

export function useLocalStorage<T>(
  key: string,
  init: T
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : init;
    } catch {
      return init;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      );
    } catch {
      // ignore write errors (private mode, quota, etc.)
    }
  }, [key, value]);

  return [value, setValue] as const;
}