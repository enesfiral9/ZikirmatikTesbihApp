import { useState, useCallback, useEffect, useMemo } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import * as repo from '../database/zikirRepository';
import { HapticsIntensity } from '../database/zikirRepository';

const intensityToStyle: Record<
  Exclude<HapticsIntensity, 'off'>,
  Haptics.ImpactFeedbackStyle
> = {
  light:  Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy:  Haptics.ImpactFeedbackStyle.Heavy,
};

export const useHaptics = () => {
  const db = useSQLiteContext();
  const [intensity, setIntensity] = useState<HapticsIntensity>('medium');

  useEffect(() => {
    repo.getHapticsIntensity(db).then((val) => setIntensity(val));
  }, [db]);

  const enabled = intensity !== 'off';

  const trigger = useCallback(async () => {
    if (intensity === 'off') return;
    await Haptics.impactAsync(intensityToStyle[intensity]);
  }, [intensity]);

  const triggerSuccess = useCallback(async () => {
    if (intensity === 'off') return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [intensity]);

  const triggerTargetReached = useCallback(async () => {
    if (intensity === 'off') return;
    const style = intensityToStyle[intensity];
    const gaps =
      intensity === 'light'
        ? [60, 60, 80, 60, 60, 80, 60, 60, 80, 60]
        : [80, 80, 100, 80, 80, 100, 80, 80, 100, 80];

    for (const gap of gaps) {
      await Haptics.impactAsync(style);
      await new Promise((r) => setTimeout(r, gap));
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [intensity]);

  const refresh = useCallback(async () => {
    const val = await repo.getHapticsIntensity(db);
    setIntensity(val);
  }, [db]);

  const toggle = useCallback(() => {
    setIntensity((prev) => {
      const next: HapticsIntensity = prev === 'off' ? 'medium' : 'off';
      repo.setHapticsIntensity(db, next);
      return next;
    });
  }, [db]);

  const setIntensityWithPersist = useCallback((val: HapticsIntensity) => {
    setIntensity(val);
    repo.setHapticsIntensity(db, val);
  }, [db]);

  return useMemo(
    () => ({ enabled, intensity, trigger, triggerSuccess, triggerTargetReached, toggle, setIntensityWithPersist, refresh }),
    [enabled, intensity, trigger, triggerSuccess, triggerTargetReached, toggle, setIntensityWithPersist, refresh]
  );
};
