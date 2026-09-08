import { getDB, resetDB } from './db';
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

/**
 * Android'de NullPointerException gelirse bağlantıyı sıfırlayıp
 * bir kez daha dener. Veri kaybını önler.
 */
const withDB = async <T>(fn: (db: Awaited<ReturnType<typeof getDB>>) => Promise<T>): Promise<T> => {
  try {
    const db = await getDB();
    return await fn(db);
  } catch (err: any) {
    const msg: string = err?.message ?? '';
    // NullPointerException veya "database is closed" hatası — bağlantıyı yenile
    if (msg.includes('NullPointerException') || msg.includes('database is closed') || msg.includes('prepareAsync')) {
      console.warn('[DB] Bağlantı hatası, yeniden açılıyor...', msg);
      resetDB();
      const freshDb = await getDB();
      return await fn(freshDb);
    }
    throw err;
  }
};

export const getAll = async (): Promise<Zikir[]> => {
  return withDB(async (db) => {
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
  });
};

export const insert = async (data: ZikirFormData, count: number): Promise<number> => {
  return withDB(async (db) => {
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
  });
};

export const update = async (id: number, count: number, data?: ZikirFormData): Promise<void> => {
  return withDB(async (db) => {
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
  });
};

export const remove = async (id: number): Promise<void> => {
  return withDB(async (db) => {
    await db.runAsync('DELETE FROM zikirler WHERE id = ?', id);
    // Eğer silinen zikir aktif olan zikirse, ayarı temizle
    const activeId = await getActiveZikirId();
    if (activeId === id) {
      await setActiveZikirId(null);
    }
  });
};

export const setActiveZikirId = async (id: number | null): Promise<void> => {
  return withDB(async (db) => {
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      'active_zikir_id',
      id !== null ? String(id) : 'none'
    );
  });
};

export const getActiveZikirId = async (): Promise<number | null> => {
  return withDB(async (db) => {
    const row = await db.getFirstAsync<any>(
      'SELECT value FROM settings WHERE key = ?',
      'active_zikir_id'
    );
    if (row && row.value) {
      if (row.value === 'none') return null;
      return parseInt(row.value, 10);
    }
    // Ayar hiç kaydedilmemişse null döndür (ilk kurulum)
    return null;
  });
};

export const getLastActiveZikir = async (): Promise<Zikir | null> => {
  return withDB(async (db) => {
    const activeId = await getActiveZikirId();

    // active_zikir_id açıkça 'none' ise (null döndü) zikir yükleme
    if (activeId === null) return null;

    const row = await db.getFirstAsync<any>('SELECT * FROM zikirler WHERE id = ?', activeId);
    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      arabicName: row.arabic_name,
      count: row.count,
      target: row.target,
      createdAt: formatDate(row.created_at),
    };
  });
};
export const getSetting = async (key: string): Promise<string | null> => {
  return withDB(async (db) => {
    const row = await db.getFirstAsync<any>(
      'SELECT value FROM settings WHERE key = ?',
      key
    );
    return row?.value ?? null;
  });
};

export const setSetting = async (key: string, value: string): Promise<void> => {
  return withDB(async (db) => {
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      key,
      value
    );
  });
};

export const getThemeId = async (): Promise<string> => {
  const val = await getSetting('theme_id');
  return val ?? 'emerald';
};

export const setThemeId = async (id: string): Promise<void> => {
  return setSetting('theme_id', id);
};

export const getNightMode = async (): Promise<boolean> => {
  const val = await getSetting('night_mode');
  return val === '1';
};

export const setNightMode = async (enabled: boolean): Promise<void> => {
  return setSetting('night_mode', enabled ? '1' : '0');
};

export type HapticsIntensity = 'off' | 'light' | 'medium' | 'heavy';

export const getHapticsIntensity = async (): Promise<HapticsIntensity> => {
  const val = await getSetting('haptics_intensity');
  if (val === 'off' || val === 'light' || val === 'medium' || val === 'heavy') {
    return val;
  }
  // Eski 'haptics_enabled' ayarına geri dön (geriye dönük uyumluluk)
  const old = await getSetting('haptics_enabled');
  return old === '0' ? 'off' : 'medium';
};

export const setHapticsIntensity = async (intensity: HapticsIntensity): Promise<void> => {
  return setSetting('haptics_intensity', intensity);
};

/** @deprecated Geriye dönük uyumluluk için bırakıldı */
export const getHapticsEnabled = async (): Promise<boolean> => {
  const intensity = await getHapticsIntensity();
  return intensity !== 'off';
};

/** @deprecated Geriye dönük uyumluluk için bırakıldı */
export const setHapticsEnabled = async (enabled: boolean): Promise<void> => {
  return setHapticsIntensity(enabled ? 'medium' : 'off');
};

export const getFullScreenTouchEnabled = async (): Promise<boolean> => {
  const val = await getSetting('fullscreen_touch');
  return val === '1';
};

export const setFullScreenTouchEnabled = async (enabled: boolean): Promise<void> => {
  return setSetting('fullscreen_touch', enabled ? '1' : '0');
};
