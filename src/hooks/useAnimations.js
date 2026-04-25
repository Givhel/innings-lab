import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Animated counter hook — smoothly counts from old value to new value
 */
export function useAnimatedCounter(targetValue, duration = 600) {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const prevValueRef = useRef(targetValue);
  const frameRef = useRef(null);

  useEffect(() => {
    const startValue = prevValueRef.current;
    const diff = targetValue - startValue;

    if (diff === 0) return;

    const startTime = performance.now();

    function animate(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + diff * eased;

      setDisplayValue(
        Number.isInteger(targetValue) ? Math.round(current) : parseFloat(current.toFixed(1))
      );

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        prevValueRef.current = targetValue;
      }
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [targetValue, duration]);

  return displayValue;
}

/**
 * Debounced callback
 */
export function useDebounce(callback, delay) {
  const timerRef = useRef(null);

  return useCallback((...args) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => callback(...args), delay);
  }, [callback, delay]);
}
