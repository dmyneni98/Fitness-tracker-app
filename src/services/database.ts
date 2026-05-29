import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('tracker.db');

export interface FoodEntry {
  id: number;
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: number;
  servingUnit: string;
  quantity: number;
  loggedAt: string;
}

export interface WeightEntry {
  id: number;
  weight: number;
  unit: 'kg' | 'lbs';
  loggedAt: string;
  note?: string;
}

const FOOD_RETENTION_DAYS = 90;
const WEIGHT_RETENTION_DAYS = 365;

export function initDatabase(): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS food_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      serving_size REAL NOT NULL,
      serving_unit TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 1,
      logged_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS weight_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weight REAL NOT NULL,
      unit TEXT NOT NULL DEFAULT 'kg',
      note TEXT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_food_logged_at ON food_entries(logged_at);
    CREATE INDEX IF NOT EXISTS idx_weight_logged_at ON weight_entries(logged_at);
  `);
  pruneOldEntries();
}

initDatabase();

function pruneOldEntries(): void {
  db.runSync(
    `DELETE FROM food_entries WHERE logged_at < datetime('now', '-${FOOD_RETENTION_DAYS} days')`,
  );
  db.runSync(
    `DELETE FROM weight_entries WHERE logged_at < datetime('now', '-${WEIGHT_RETENTION_DAYS} days')`,
  );
}

// Food entries

export function insertFoodEntry(
  entry: Omit<FoodEntry, 'id' | 'loggedAt'>,
): number {
  const result = db.runSync(
    `INSERT INTO food_entries (name, brand, calories, protein, carbs, fat, serving_size, serving_unit, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.name,
    entry.brand ?? null,
    entry.calories,
    entry.protein,
    entry.carbs,
    entry.fat,
    entry.servingSize,
    entry.servingUnit,
    entry.quantity,
  );
  return result.lastInsertRowId;
}

export function getFoodEntriesForDate(date: string): FoodEntry[] {
  const rows = db.getAllSync<any>(
    `SELECT * FROM food_entries WHERE date(logged_at) = date(?) ORDER BY logged_at DESC`,
    date,
  );
  return rows.map(rowToFoodEntry);
}

export function getFoodEntriesForRange(start: string, end: string): FoodEntry[] {
  const rows = db.getAllSync<any>(
    `SELECT * FROM food_entries WHERE date(logged_at) BETWEEN date(?) AND date(?) ORDER BY logged_at DESC`,
    start,
    end,
  );
  return rows.map(rowToFoodEntry);
}

export function deleteFoodEntry(id: number): void {
  db.runSync('DELETE FROM food_entries WHERE id = ?', id);
}

function rowToFoodEntry(row: any): FoodEntry {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand ?? undefined,
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    servingSize: row.serving_size,
    servingUnit: row.serving_unit,
    quantity: row.quantity,
    loggedAt: row.logged_at,
  };
}

// Weight entries

export function insertWeightEntry(
  weight: number,
  unit: 'kg' | 'lbs',
  note?: string,
): number {
  const result = db.runSync(
    `INSERT INTO weight_entries (weight, unit, note) VALUES (?, ?, ?)`,
    weight,
    unit,
    note ?? null,
  );
  return result.lastInsertRowId;
}

export function getWeightEntries(limit = 90): WeightEntry[] {
  const rows = db.getAllSync<any>(
    `SELECT * FROM weight_entries ORDER BY logged_at DESC LIMIT ?`,
    limit,
  );
  return rows.map(rowToWeightEntry);
}

export function deleteWeightEntry(id: number): void {
  db.runSync('DELETE FROM weight_entries WHERE id = ?', id);
}

function rowToWeightEntry(row: any): WeightEntry {
  return {
    id: row.id,
    weight: row.weight,
    unit: row.unit,
    note: row.note ?? undefined,
    loggedAt: row.logged_at,
  };
}
