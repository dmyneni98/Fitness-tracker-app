import { useState, useEffect, useCallback } from 'react';
import {
  FoodEntry,
  getFoodEntriesForDate,
  insertFoodEntry,
  deleteFoodEntry,
} from '../services/database';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function useFoodLog(date?: string) {
  const targetDate = date ?? todayISO();
  const [entries, setEntries] = useState<FoodEntry[]>([]);

  const load = useCallback(() => {
    setEntries(getFoodEntriesForDate(targetDate));
  }, [targetDate]);

  useEffect(() => {
    load();
  }, [load]);

  const addEntry = useCallback(
    (entry: Omit<FoodEntry, 'id' | 'loggedAt'>) => {
      insertFoodEntry(entry);
      load();
    },
    [load],
  );

  const removeEntry = useCallback(
    (id: number) => {
      deleteFoodEntry(id);
      load();
    },
    [load],
  );

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories * e.quantity,
      protein: acc.protein + e.protein * e.quantity,
      carbs: acc.carbs + e.carbs * e.quantity,
      fat: acc.fat + e.fat * e.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return { entries, addEntry, removeEntry, totals, reload: load };
}
