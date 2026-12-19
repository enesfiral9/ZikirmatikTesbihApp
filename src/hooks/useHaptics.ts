import { useState, useCallback, useEffect, useMemo } from 'react';
import { Platform, Vibration } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import * as repo from '../database/zikirRepository';
import { HapticsIntensity } from '../database/zikirRepository';

const ANDROID_TAP_MS = 50;
const ANDROID_SUCCESS_PATTERN = [0, 60, 45, 90];
const ANDROID_TARGET_PATTERN = [0, 85, 55, 85, 55, 160];

export const vibrateStrongPulse = () => {
  if (Platform.OS === 'android') {
    Vibration.vibrate(ANDROID_TAP_MS);
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  }
};

export const useHaptics = () => {
  const db = useSQLiteContext();
  const [intensity, setIntensity] = useState<HapticsIntensity>('heavy');

  useEffect(() => {
    repo.getHapticsIntensity(db).then((val) => setIntensity(val));
  }, [db]);

  const enabled = intensity !== 'off';

  const trigger = useCallback(async () => {
    if (intensity === 'off') return;
    vibrateStrongPulse();
  }, [intensity]);

  const triggerSuccess = useCallback(async () => {
    if (intensity === 'off') return;
    if (Platform.OS === 'android') {
      Vibration.vibrate(ANDROID_SUCCESS_PATTERN);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [intensity]);

  const triggerTargetReached = useCallback(async () => {
    if (intensity === 'off') return;
    if (Platform.OS === 'android') {
      Vibration.vibrate(ANDROID_TARGET_PATTERN);
      return;
    }
    const gaps = [90, 90, 110];
    for (const gap of gaps) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      await new Promise((r) => setTimeout(r, gap));
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [intensity]);

  const refresh = useCallback(async () => {
    const val = await repo.getHapticsIntensity(db);
    setIntensity(val);
  }, [db]);

  const toggle = useCallback(() => {
    setIntensity((prev) => {
      const next: HapticsIntensity = prev === 'off' ? 'heavy' : 'off';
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
