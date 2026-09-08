import { useState, useRef, useCallback } from 'react';

interface UseCounterOptions {
  target: number;
  onTargetReached?: () => void;
}

export const useCounter = ({ target, onTargetReached }: UseCounterOptions) => {
  const [count, setCount] = useState(0);
  const targetReachedFired = useRef(false);

  const increment = useCallback(() => {
    setCount((prev) => {
      const next = prev + 1;
      if (target > 0 && next >= target && !targetReachedFired.current) {
        targetReachedFired.current = true;
        onTargetReached?.();
      }
      return next;
    });
  }, [target, onTargetReached]);

  const reset = useCallback(() => {
    setCount(0);
    targetReachedFired.current = false;
  }, []);

  /** Bir geri al — sayacı 1 azalt (minimum 0) */
  const decrement = useCallback(() => {
    setCount((prev) => {
      const next = Math.max(0, prev - 1);
      // Hedefin altına düştüyse yeniden tetiklenebilir
      if (target > 0 && next < target) {
        targetReachedFired.current = false;
      }
      return next;
    });
  }, [target]);

  /** Dışarıdan yüklenen bir sayı zaten hedefe ulaşmışsa tekrar tetiklememek için işaretle */
  const markTargetReached = useCallback(() => {
    targetReachedFired.current = true;
  }, []);

  return { count, setCount, increment, decrement, reset, markTargetReached };
};
