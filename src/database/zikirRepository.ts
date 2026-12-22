import { SQLiteDatabase } from 'expo-sqlite';
import { Zikir, ZikirFormData } from '../types';

const formatDate = (iso: string): string => {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${mins}`;
};

// ── CRUD ─────────────────────────────────────────────────────────────────────

export const getAll = async (db: SQLiteDatabase): Promise<Zikir[]> => {
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM zikirler ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    arabicName: r.arabic_name,
    count: r.count,
    target: r.target,
    createdAt: formatDate(r.created_at),
  }));
};

export const insert = async (
  db: SQLiteDatabase,
  data: ZikirFormData,
  count: number
): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO zikirler (name, arabic_name, count, target, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    data.name,
    data.arabicName ?? '',
    count,
    data.target,
    new Date().toISOString()
  );
  return result.lastInsertRowId;
};

export const update = async (
  db: SQLiteDatabase,
  id: number,
  count: number,
  data?: ZikirFormData
): Promise<void> => {
  if (data) {
    await db.runAsync(
      'UPDATE zikirler SET name = ?, arabic_name = ?, count = ?, target = ? WHERE id = ?',
      data.name,
      data.arabicName ?? '',
      count,
      data.target,
      id
    );
  } else {
    await db.runAsync('UPDATE zikirler SET count = ? WHERE id = ?', count, id);
  }
};

export const resetCount = async (db: SQLiteDatabase, id: number): Promise<void> => {
  await db.runAsync('UPDATE zikirler SET count = 0 WHERE id = ?', id);
};

export const remove = async (db: SQLiteDatabase, id: number): Promise<void> => {
  await db.runAsync('DELETE FROM zikirler WHERE id = ?', id);
  const activeId = await getActiveZikirId(db);
  if (activeId === id) {
    await setActiveZikirId(db, null);
  }
};

// ── Settings ──────────────────────────────────────────────────────────────────

export const getSetting = async (
  db: SQLiteDatabase,
  key: string
): Promise<string | null> => {
  const row = await db.getFirstAsync<any>(
    'SELECT value FROM settings WHERE key = ?',
    key
  );
  return row?.value ?? null;
};

export const setSetting = async (
  db: SQLiteDatabase,
  key: string,
  value: string
): Promise<void> => {
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key,
    value
  );
};

// ── Active zikir ──────────────────────────────────────────────────────────────

export const setActiveZikirId = async (
  db: SQLiteDatabase,
  id: number | null
): Promise<void> => {
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    'active_zikir_id',
    id !== null ? String(id) : 'none'
  );
};

export const getActiveZikirId = async (
  db: SQLiteDatabase
): Promise<number | null> => {
  const row = await db.getFirstAsync<any>(
    'SELECT value FROM settings WHERE key = ?',
    'active_zikir_id'
  );
  if (row && row.value) {
    if (row.value === 'none') return null;
    return parseInt(row.value, 10);
  }
  return null;
};

export const getLastActiveZikir = async (
  db: SQLiteDatabase
): Promise<Zikir | null> => {
  const activeId = await getActiveZikirId(db);
  if (activeId === null) return null;

  const row = await db.getFirstAsync<any>(
    'SELECT * FROM zikirler WHERE id = ?',
    activeId
  );
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    arabicName: row.arabic_name,
    count: row.count,
    target: row.target,
    createdAt: formatDate(row.created_at),
  };
};

// ── Theme / Night mode / Haptics / Touch ────────────────────────────────────

export const getThemeId = async (db: SQLiteDatabase): Promise<string> => {
  const val = await getSetting(db, 'theme_id');
  return val ?? 'emerald';
};

export const setThemeId = async (
  db: SQLiteDatabase,
  id: string
): Promise<void> => setSetting(db, 'theme_id', id);

export const getNightMode = async (db: SQLiteDatabase): Promise<boolean> => {
  const val = await getSetting(db, 'night_mode');
  return val === '1';
};

export const setNightMode = async (
  db: SQLiteDatabase,
  enabled: boolean
): Promise<void> => setSetting(db, 'night_mode', enabled ? '1' : '0');

export type HapticsIntensity = 'off' | 'heavy';

export const getHapticsIntensity = async (
  db: SQLiteDatabase
): Promise<HapticsIntensity> => {
  const val = await getSetting(db, 'haptics_intensity');
  if (val === 'off') {
    return 'off';
  }
  if (val === 'light' || val === 'medium' || val === 'heavy') {
    return 'heavy';
  }
  const old = await getSetting(db, 'haptics_enabled');
  return old === '0' ? 'off' : 'heavy';
};

export const setHapticsIntensity = async (
  db: SQLiteDatabase,
  intensity: HapticsIntensity
): Promise<void> => setSetting(db, 'haptics_intensity', intensity);

export const getFullScreenTouchEnabled = async (
  db: SQLiteDatabase
): Promise<boolean> => {
  const val = await getSetting(db, 'fullscreen_touch');
  return val === '1';
};

export const setFullScreenTouchEnabled = async (
  db: SQLiteDatabase,
  enabled: boolean
): Promise<void> => setSetting(db, 'fullscreen_touch', enabled ? '1' : '0');

export const getVolumeKeyEnabled = async (
  db: SQLiteDatabase
): Promise<boolean> => {
  const val = await getSetting(db, 'volume_key_enabled');
  return val !== '0';
};

export const setVolumeKeyEnabled = async (
  db: SQLiteDatabase,
  enabled: boolean
): Promise<void> => setSetting(db, 'volume_key_enabled', enabled ? '1' : '0');

export interface CounterScreenSettings {
  themeId: string;
  nightMode: boolean;
  fullScreenTouch: boolean;
  volumeKeyEnabled: boolean;
  fridayBannerDismissedDate: string | null;
  zikirResetId: string | null;
  backupRestored: boolean;
}

/** CounterScreen için gereken tüm ayarları tek SQLite sorgusunda çeker */
export const getCounterScreenSettings = async (
  db: SQLiteDatabase
): Promise<CounterScreenSettings> => {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN ('theme_id', 'night_mode', 'fullscreen_touch', 'volume_key_enabled', 'friday_banner_dismissed_date', 'zikir_reset_id', 'backup_restored')`
  );
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return {
    themeId: map['theme_id'] ?? 'emerald',
    nightMode: map['night_mode'] === '1',
    fullScreenTouch: map['fullscreen_touch'] === '1',
    volumeKeyEnabled: map['volume_key_enabled'] !== '0',
    fridayBannerDismissedDate: map['friday_banner_dismissed_date'] ?? null,
    zikirResetId: map['zikir_reset_id'] || null,
    backupRestored: map['backup_restored'] === '1',
  };
};

// ── Backup (Export / Import) ──────────────────────────────────────────────────

export interface BackupZikir {
  name: string;
  arabicName: string;
  count: number;
  target: number;
  createdAt: string; // Raw ISO 8601 timestamp
}

export interface BackupSettings {
  theme_id?: string;
  night_mode?: string;
  fullscreen_touch?: string;
  volume_key_enabled?: string;
  haptics_intensity?: string;
  app_language?: string;
}

const BACKUP_SETTING_KEYS: (keyof BackupSettings)[] = [
  'theme_id',
  'night_mode',
  'fullscreen_touch',
  'volume_key_enabled',
  'haptics_intensity',
  'app_language',
];

export const exportAllData = async (
  db: SQLiteDatabase
): Promise<{ zikirler: BackupZikir[]; settings: BackupSettings }> => {
  const rows = await db.getAllAsync<{
    name: string;
    arabic_name: string | null;
    count: number;
    target: number;
    created_at: string;
  }>('SELECT name, arabic_name, count, target, created_at FROM zikirler ORDER BY created_at DESC');

  const settingRows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN (${BACKUP_SETTING_KEYS.map(() => '?').join(', ')})`,
    ...BACKUP_SETTING_KEYS
  );

  const settings: BackupSettings = {};
  for (const r of settingRows) {
    if (BACKUP_SETTING_KEYS.includes(r.key as keyof BackupSettings)) {
      settings[r.key as keyof BackupSettings] = r.value;
    }
  }

  return {
    zikirler: rows.map((r) => ({
      name: r.name,
      arabicName: r.arabic_name ?? '',
      count: r.count,
      target: r.target,
      createdAt: r.created_at,
    })),
    settings,
  };
};

const makeDuplicateKey = (z: BackupZikir): string =>
  `${z.name.trim()}|${z.arabicName.trim()}|${z.count}|${z.target}|${z.createdAt}`;

export const importAllData = async (
  db: SQLiteDatabase,
  zikirler: BackupZikir[],
  settings: BackupSettings | undefined,
  mode: 'merge' | 'replace'
): Promise<{ importedCount: number; skippedCount: number }> => {
  let importedCount = 0;
  let skippedCount = 0;

  await db.withTransactionAsync(async () => {
    if (mode === 'replace') {
      await db.runAsync('DELETE FROM zikirler');
      for (const z of zikirler) {
        await db.runAsync(
          `INSERT INTO zikirler (name, arabic_name, count, target, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          z.name,
          z.arabicName,
          z.count,
          z.target,
          z.createdAt
        );
        importedCount++;
      }

      if (settings) {
        for (const key of BACKUP_SETTING_KEYS) {
          const val = settings[key];
          if (typeof val === 'string') {
            const normalized =
              key === 'haptics_intensity' ? (val === 'off' ? 'off' : 'heavy') : val;
            await db.runAsync(
              'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
              key,
              normalized
            );
          }
        }
      }

      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        'active_zikir_id',
        'none'
      );
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        'zikir_reset_id',
        ''
      );
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        'backup_restored',
        '1'
      );
    } else {
      const existingRows = await db.getAllAsync<{
        name: string;
        arabic_name: string | null;
        count: number;
        target: number;
        created_at: string;
      }>('SELECT name, arabic_name, count, target, created_at FROM zikirler');

      const existingKeys = new Set(
        existingRows.map((r) =>
          makeDuplicateKey({
            name: r.name,
            arabicName: r.arabic_name ?? '',
            count: r.count,
            target: r.target,
            createdAt: r.created_at,
          })
        )
      );

      for (const z of zikirler) {
        const key = makeDuplicateKey(z);
        if (existingKeys.has(key)) {
          skippedCount++;
          continue;
        }
        existingKeys.add(key);
        await db.runAsync(
          `INSERT INTO zikirler (name, arabic_name, count, target, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          z.name,
          z.arabicName,
          z.count,
          z.target,
          z.createdAt
        );
        importedCount++;
      }
    }
  });

  return { importedCount, skippedCount };
};
