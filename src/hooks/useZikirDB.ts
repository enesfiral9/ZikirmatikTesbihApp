import { useState, useEffect, useCallback } from 'react';
import { Zikir, ZikirFormData } from '../types';
import * as repo from '../database/zikirRepository';

export const useZikirDB = () => {
  const [zikirler, setZikirler] = useState<Zikir[]>([]);
  const [activeZikirId, setActiveZikirIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [data, activeId] = await Promise.all([
        repo.getAll(),
        repo.getActiveZikirId(),
      ]);
      setZikirler(data);
      setActiveZikirIdState(activeId);
    } catch (e) {
      console.error('useZikirDB refresh error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // İlk yüklemede bir kez çek
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = useCallback(
    async (formData: ZikirFormData, count: number): Promise<Zikir> => {
      const id = await repo.insert(formData, count);
      await repo.setActiveZikirId(id);
      setActiveZikirIdState(id);
      // refresh() çağrısını burada yapmıyoruz; çağıran ekran gerekirse yapabilir
      return {
        id,
        name: formData.name,
        arabicName: formData.arabicName,
        count,
        target: formData.target,
        createdAt: new Date().toISOString(),
      };
    },
    []
  );

  const updateZikir = useCallback(
    async (id: number, count: number, formData?: ZikirFormData) => {
      await repo.update(id, count, formData);
      await refresh();
    },
    [refresh]
  );

  const deleteZikir = useCallback(
    async (id: number) => {
      await repo.remove(id);
      await refresh();
    },
    [refresh]
  );

  const setActiveZikirId = useCallback(async (id: number | null) => {
    await repo.setActiveZikirId(id);
    setActiveZikirIdState(id);
  }, []);

  const getLastActiveZikir = useCallback(async (): Promise<Zikir | null> => {
    return await repo.getLastActiveZikir();
  }, []);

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
