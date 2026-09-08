import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const initDB = async (): Promise<SQLite.SQLiteDatabase> => {
  const instance = await SQLite.openDatabaseAsync('zikirmatik.db');
  await instance.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    CREATE TABLE IF NOT EXISTS zikirler (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      arabic_name TEXT    DEFAULT '',
      count       INTEGER NOT NULL DEFAULT 0,
      target      INTEGER NOT NULL DEFAULT 33,
      created_at  TEXT    NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key         TEXT PRIMARY KEY,
      value       TEXT
    );
  `);
  return instance;
};

export const getDB = async (): Promise<SQLite.SQLiteDatabase> => {
  // Zaten açık ve geçerli bir bağlantı varsa döndür
  if (db) return db;

  // Eğer init hali hazırda sürmedeyse bekle (paralel çağrı kilidi)
  if (initPromise) return initPromise;

  initPromise = initDB()
    .then((instance) => {
      db = instance;
      initPromise = null;
      return instance;
    })
    .catch((err) => {
      initPromise = null;
      db = null;
      throw err;
    });

  return initPromise;
};

// Bağlantıyı sıfırla — NullPointerException sonrasında repository çağırabilir
export const resetDB = (): void => {
  db = null;
  initPromise = null;
};
