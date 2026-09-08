import { useState, useCallback, useEffect } from 'react';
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
  const [intensity, setIntensity] = useState<HapticsIntensity>('medium');

  // Başlangıçta DB'den titreşim şiddetini oku
  useEffect(() => {
    repo.getHapticsIntensity().then((val) => setIntensity(val));
  }, []);

  const enabled = intensity !== 'off';

  const trigger = useCallback(async () => {
    if (intensity === 'off') return;
    await Haptics.impactAsync(intensityToStyle[intensity]);
  }, [intensity]);

  const triggerSuccess = useCallback(async () => {
    if (intensity === 'off') return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [intensity]);

  /** Hedefe ulaşınca: ~2 saniyelik yoğun titreşim */
  const triggerTargetReached = useCallback(async () => {
    if (intensity === 'off') return;
    const style = intensityToStyle[intensity];
    const gaps =
      intensity === 'light'
        ? [60, 60, 80, 60, 60, 80, 60, 60, 80, 60]
        : intensity === 'medium'
        ? [80, 80, 100, 80, 80, 100, 80, 80, 100, 80]
        : [80, 80, 100, 80, 80, 100, 80, 80, 100, 80]; // heavy

    for (const gap of gaps) {
      await Haptics.impactAsync(style);
      await new Promise((r) => setTimeout(r, gap));
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [intensity]);

  // DB'den titreşim şiddetini yeniden yükle
  const refresh = useCallback(async () => {
    const val = await repo.getHapticsIntensity();
    setIntensity(val);
  }, []);

  /** Toggle: off → medium, diğeri → off */
  const toggle = useCallback(() => {
    setIntensity((prev) => {
      const next: HapticsIntensity = prev === 'off' ? 'medium' : 'off';
      repo.setHapticsIntensity(next);
      return next;
    });
  }, []);

  /** Dışarıdan (Settings) şiddeti set et ve DB'ye kaydet */
  const setIntensityWithPersist = useCallback((val: HapticsIntensity) => {
    setIntensity(val);
    repo.setHapticsIntensity(val);
  }, []);

  return { enabled, intensity, trigger, triggerSuccess, triggerTargetReached, toggle, setIntensityWithPersist, refresh };
};

