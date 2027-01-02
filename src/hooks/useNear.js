import { useEffect, useState } from "react";

/**
 * True once the element is within one screen of view, and from then on. For
 * work that should be ready when a visitor arrives, but not before.
 */
export function useNear(ref) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && setNear(true),
      { rootMargin: "100% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, near]);

  return near;
}
