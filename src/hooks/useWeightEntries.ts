import { useState, useEffect, useCallback } from 'react';
import {
  WeightEntry,
  getWeightEntries,
  insertWeightEntry,
  deleteWeightEntry,
} from '../services/database';

export function useWeightEntries(limit = 90) {
  const [entries, setEntries] = useState<WeightEntry[]>([]);

  const load = useCallback(() => {
    setEntries(getWeightEntries(limit));
  }, [limit]);

  useEffect(() => {
    load();
  }, [load]);

  const addEntry = useCallback(
    (weight: number, unit: 'kg' | 'lbs', note?: string) => {
      insertWeightEntry(weight, unit, note);
      load();
    },
    [load],
  );

  const removeEntry = useCallback(
    (id: number) => {
      deleteWeightEntry(id);
      load();
    },
    [load],
  );

  const latest = entries[0] ?? null;

  return { entries, addEntry, removeEntry, latest, reload: load };
}
