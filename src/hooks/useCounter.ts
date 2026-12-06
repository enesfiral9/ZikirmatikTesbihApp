import { useState, useRef, useCallback } from 'react';

interface UseCounterOptions {
  target: number;
  onTargetReached?: () => void;
}

export const useCounter = ({ target, onTargetReached }: UseCounterOptions) => {
  const [count, setCount] = useState(0);
  // Hedefe ulaşıldığında sayım kilitlendi mi?
  const [isLocked, setIsLocked] = useState(false);
  // Hedefe ulaşıldığında bir kez ateşlendi mi?
  const targetReachedFired = useRef(false);

  const increment = useCallback(() => {
    setIsLocked((locked) => {
      if (locked) return locked; // Kilitliyse sayımı durdur
      setCount((prev) => {
        const next = prev + 1;
        if (target > 0 && next >= target && !targetReachedFired.current) {
          targetReachedFired.current = true;
          setTimeout(() => onTargetReached?.(), 0);
          // Hedefe ulaşınca kilitle (bir sonraki render'da isLocked=true olur)
          setTimeout(() => setIsLocked(true), 0);
        }
        return next;
      });
      return locked;
    });
  }, [target, onTargetReached]);

  /** Kilidi aç — kullanıcı "Devam Et" veya "Bitir" diyince çağrılır */
  const unlock = useCallback(() => {
    setIsLocked(false);
  }, []);

  const reset = useCallback(() => {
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
        setIsLocked(false);
      }
      return next;
    });
  }, [target]);

  /** Dışarıdan yüklenen bir sayı zaten hedefe ulaşmışsa tekrar tetiklememek için işaretle */
  const markTargetReached = useCallback((loadedCount: number) => {
    if (target > 0 && loadedCount >= target) {
      targetReachedFired.current = true;
    }
  }, [target]);

  return { count, setCount, isLocked, unlock, increment, decrement, reset, markTargetReached };
};
