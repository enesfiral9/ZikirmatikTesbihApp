import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import type { SQLiteDatabase } from 'expo-sqlite';
import * as repo from '../database/zikirRepository';
import type { BackupSettings, BackupZikir } from '../database/zikirRepository';
import { THEMES } from '../theme/themes';

const BACKUP_APP_ID = 'zikirmatik-tesbih';
const BACKUP_VERSION = 1;
const MAX_BACKUP_ITEMS = 10000;
const VALID_THEME_IDS = new Set(THEMES.map((th) => th.id));

export interface ZikirBackupFile {
  app: typeof BACKUP_APP_ID;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  zikirler: BackupZikir[];
  settings?: BackupSettings;
}

const buildBackupFileName = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `zikirmatik-yedek-${y}-${m}-${day}_${hh}-${mm}.json`;
};

const isPickerCancelledError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const msg = String((err as { message?: unknown }).message ?? '');
  const code = String((err as { code?: unknown }).code ?? '');
  return /cancel/i.test(msg) || /cancel/i.test(code);
};

const sanitizeZikir = (item: unknown): BackupZikir | null => {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  if (typeof obj.name !== 'string') return null;
  const name = obj.name.trim();
  if (!name) return null;

  const rawCount = Number(obj.count);
  const rawTarget = Number(obj.target);
  const count = Number.isFinite(rawCount) && rawCount >= 0 ? Math.floor(rawCount) : 0;
  const target = Number.isFinite(rawTarget) && rawTarget >= 0 ? Math.floor(rawTarget) : 0;
  const arabicName = typeof obj.arabicName === 'string' ? obj.arabicName.trim() : '';

  const rawDate = typeof obj.createdAt === 'string' ? obj.createdAt : '';
  const parsedTime = rawDate ? Date.parse(rawDate) : NaN;
  const createdAt = Number.isNaN(parsedTime)
    ? new Date().toISOString()
    : new Date(parsedTime).toISOString();

  return { name, arabicName, count, target, createdAt };
};

const sanitizeSettings = (raw: unknown): BackupSettings | undefined => {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: BackupSettings = {};

  if (typeof obj.theme_id === 'string' && VALID_THEME_IDS.has(obj.theme_id)) {
    out.theme_id = obj.theme_id;
  }
  if (obj.night_mode === '0' || obj.night_mode === '1') {
    out.night_mode = obj.night_mode;
  }
  if (obj.fullscreen_touch === '0' || obj.fullscreen_touch === '1') {
    out.fullscreen_touch = obj.fullscreen_touch;
  }
  if (obj.volume_key_enabled === '0' || obj.volume_key_enabled === '1') {
    out.volume_key_enabled = obj.volume_key_enabled;
  }
  if (
    obj.haptics_intensity === 'off' ||
    obj.haptics_intensity === 'light' ||
    obj.haptics_intensity === 'medium' ||
    obj.haptics_intensity === 'heavy'
  ) {
    out.haptics_intensity = obj.haptics_intensity === 'off' ? 'off' : 'heavy';
  }
  if (obj.app_language === 'tr' || obj.app_language === 'en') {
    out.app_language = obj.app_language;
  }

  return Object.keys(out).length > 0 ? out : undefined;
};

const buildPayloadJson = async (
  db: SQLiteDatabase
): Promise<{ json: string; count: number } | null> => {
  const { zikirler, settings } = await repo.exportAllData(db);
  if (zikirler.length === 0) return null;

  const payload: ZikirBackupFile = {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    zikirler,
    settings,
  };

  return { json: JSON.stringify(payload, null, 2), count: zikirler.length };
};

export const saveBackupToDevice = async (
  db: SQLiteDatabase
): Promise<
  | { status: 'saved'; fileName: string; count: number }
  | { status: 'empty' }
  | { status: 'canceled' }
> => {
  const built = await buildPayloadJson(db);
  if (!built) return { status: 'empty' };

  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (err) {
    if (isPickerCancelledError(err)) {
      return { status: 'canceled' };
    }
    throw err;
  }

  if (!directory) {
    return { status: 'canceled' };
  }

  const fileName = buildBackupFileName();
  const file = directory.createFile(fileName, 'application/json');
  file.write(built.json);

  return { status: 'saved', fileName: file.name || fileName, count: built.count };
};

export const exportBackupToShare = async (
  db: SQLiteDatabase,
  dialogTitle: string
): Promise<
  | { status: 'shared'; count: number }
  | { status: 'empty' }
  | { status: 'unavailable' }
> => {
  const built = await buildPayloadJson(db);
  if (!built) return { status: 'empty' };

  const available = await Sharing.isAvailableAsync();
  if (!available) return { status: 'unavailable' };

  const fileName = buildBackupFileName();
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  file.write(built.json);

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle,
    UTI: 'public.json',
  });

  return { status: 'shared', count: built.count };
};

export type PickBackupResult =
  | { status: 'canceled' }
  | { status: 'invalid' }
  | { status: 'ok'; zikirler: BackupZikir[]; settings?: BackupSettings };

export const pickAndParseBackup = async (): Promise<PickBackupResult> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  const asset = result.assets[0];
  try {
    const file = new File(asset.uri);
    const rawText = (await file.text()).replace(/^\uFEFF/, '');
    const parsed = JSON.parse(rawText) as Record<string, unknown>;

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.app !== BACKUP_APP_ID ||
      !Array.isArray(parsed.zikirler)
    ) {
      return { status: 'invalid' };
    }

    const sanitized: BackupZikir[] = [];
    for (const item of parsed.zikirler.slice(0, MAX_BACKUP_ITEMS)) {
      const s = sanitizeZikir(item);
      if (s) sanitized.push(s);
    }

    if (sanitized.length === 0) {
      return { status: 'invalid' };
    }

    return {
      status: 'ok',
      zikirler: sanitized,
      settings: sanitizeSettings(parsed.settings),
    };
  } catch {
    return { status: 'invalid' };
  }
};
