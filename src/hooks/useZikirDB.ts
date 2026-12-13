import { useState, useEffect, useCallback, useRef } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { Zikir, ZikirFormData } from '../types';
import * as repo from '../database/zikirRepository';

interface UseZikirDBOptions {
  autoLoad?: boolean;
}

export const useZikirDB = (options?: UseZikirDBOptions) => {
  const autoLoad = options?.autoLoad ?? true;
  const db = useSQLiteContext();
  const [zikirler, setZikirler] = useState<Zikir[]>([]);
  const [activeZikirId, setActiveZikirIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(autoLoad);
  const hasLoadedOnce = useRef(false);

  const refresh = useCallback(async () => {
    // İlk yüklemeden sonraki yenilemelerde listeyi gizleyip spinner göstermemek için
    if (!hasLoadedOnce.current) {
      setLoading(true);
    }
    try {
      const [data, activeId] = await Promise.all([
        repo.getAll(db),
        repo.getActiveZikirId(db),
      ]);
      setZikirler(data);
      setActiveZikirIdState(activeId);
      hasLoadedOnce.current = true;
    } catch (e) {
      console.error('useZikirDB refresh error:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    if (autoLoad) {
      refresh();
    }
  }, [autoLoad, refresh]);

  const save = useCallback(
    async (formData: ZikirFormData, count: number): Promise<Zikir> => {
      const id = await repo.insert(db, formData, count);
      await repo.setActiveZikirId(db, id);
      setActiveZikirIdState(id);
      return {
        id,
        name: formData.name,
        arabicName: formData.arabicName,
        count,
        target: formData.target,
        createdAt: new Date().toISOString(),
      };
    },
    [db]
  );

  const updateZikir = useCallback(
    async (id: number, count: number, formData?: ZikirFormData) => {
      await repo.update(db, id, count, formData);
      await refresh();
    },
    [db, refresh]
  );

  const resetZikir = useCallback(
    async (id: number) => {
      await repo.resetCount(db, id);
      const activeId = await repo.getActiveZikirId(db);
      if (activeId === id) {
        await repo.setSetting(db, 'zikir_reset_id', String(id));
      }
      setZikirler((prev) =>
        prev.map((z) => (z.id === id ? { ...z, count: 0 } : z))
      );
    },
    [db]
  );

  const deleteZikir = useCallback(
    async (id: number) => {
      await repo.remove(db, id);
      await refresh();
    },
    [db, refresh]
  );

  const setActiveZikirId = useCallback(
    async (id: number | null) => {
      await repo.setActiveZikirId(db, id);
      setActiveZikirIdState(id);
    },
    [db]
  );

  const getLastActiveZikir = useCallback(async (): Promise<Zikir | null> => {
    return await repo.getLastActiveZikir(db);
  }, [db]);

  return {
    zikirler,
    activeZikirId,
    loading,
    save,
    updateZikir,
    resetZikir,
    deleteZikir,
    setActiveZikirId,
    getLastActiveZikir,
    refresh,
  };
};
