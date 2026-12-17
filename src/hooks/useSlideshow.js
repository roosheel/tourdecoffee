import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Index of the current slide. Advances every `interval` ms when there is
 * more than one slide and the visitor has not asked for reduced motion.
 */
export function useSlideshow(count, interval = 6000) {
  const [index, setIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (count < 2 || reducedMotion) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [count, interval, reducedMotion]);

  return [index, setIndex];
}
