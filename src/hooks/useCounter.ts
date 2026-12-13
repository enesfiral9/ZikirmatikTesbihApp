import { useState, useRef, useCallback } from 'react';

interface UseCounterOptions {
  target: number;
  onTargetReached?: () => void;
}

export const useCounter = ({ target, onTargetReached }: UseCounterOptions) => {
  const [count, setCount] = useState(0);
  // Hedefe ulaşıldığında sayım kilitlendi mi?
  const [isLocked, setIsLocked] = useState(false);
  const isLockedRef = useRef(false);
  // Hedefe ulaşıldığında bir kez ateşlendi mi?
  const targetReachedFired = useRef(false);

  const increment = useCallback(() => {
    if (isLockedRef.current) return; // Kilitliyse sayımı durdur
    setCount((prev) => {
      const next = prev + 1;
      if (target > 0 && next >= target && !targetReachedFired.current) {
        targetReachedFired.current = true;
        isLockedRef.current = true;
        setTimeout(() => {
          setIsLocked(true);
          onTargetReached?.();
        }, 0);
      }
      return next;
    });
  }, [target, onTargetReached]);

  /** Kilidi aç — kullanıcı "Devam Et" veya "Bitir" diyince çağrılır */
  const unlock = useCallback(() => {
    isLockedRef.current = false;
    setIsLocked(false);
  }, []);

  const reset = useCallback(() => {
    isLockedRef.current = false;
    setCount(0);
    setIsLocked(false);
    targetReachedFired.current = false;
  }, []);

  /** Bir geri al — sayacı 1 azalt (minimum 0) */
  const decrement = useCallback(() => {
    setCount((prev) => {
      const next = Math.max(0, prev - 1);
      // Hedefin altına düştüyse yeniden tetiklenebilir
      if (target > 0 && next < target) {
        targetReachedFired.current = false;
        if (isLockedRef.current) {
          isLockedRef.current = false;
          setTimeout(() => setIsLocked(false), 0);
        }
      }
      return next;
    });
  }, [target]);

  /** Dışarıdan yüklenen bir sayının hedef/kilit durumunu senkronize et */
  const markTargetReached = useCallback((loadedCount: number, nextTarget?: number) => {
    const effectiveTarget = nextTarget ?? target;
    if (effectiveTarget > 0 && loadedCount >= effectiveTarget) {
      targetReachedFired.current = true;
    } else {
      targetReachedFired.current = false;
      isLockedRef.current = false;
      setIsLocked(false);
    }
  }, [target]);

  return { count, setCount, isLocked, unlock, increment, decrement, reset, markTargetReached };
};
