import { useState, useEffect, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { Zikir, ZikirFormData } from '../types';
import * as repo from '../database/zikirRepository';

export const useZikirDB = () => {
  const db = useSQLiteContext();
  const [zikirler, setZikirler] = useState<Zikir[]>([]);
  const [activeZikirId, setActiveZikirIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [data, activeId] = await Promise.all([
        repo.getAll(db),
        repo.getActiveZikirId(db),
      ]);
      setZikirler(data);
      setActiveZikirIdState(activeId);
    } catch (e) {
      console.error('useZikirDB refresh error:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    refresh();
  }, [refresh]);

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
    deleteZikir,
    setActiveZikirId,
    getLastActiveZikir,
    refresh,
  };
};
