import { useEffect, useRef } from "react";

// Scrolling less than this after a tap keeps the tapped choice.
const LET_GO_PX = 60;

// The reading line, as a share of the free height: where it is for the first
// item and for the last. It sinks along the way, so the end of the list,
// which cannot scroll up to the middle of the screen, is still reached.
const FIRST_AT = 0.4;
const LAST_AT = 0.8;

/**
 * Calls `onReach(index)` with the item the reader has scrolled to: the last
 * child of `listRef` that starts before the reading line, which sits in the
 * free height under `coverRef` (the pinned map). Items flow like words, so
 * the items on one line are passed left to right.
 * Returns `hold()`: call it when the reader picks an item by hand, and the
 * scroll position stops choosing until they scroll on.
 */
export function useReadingLine({ listRef, coverRef, onReach, dependency }) {
  const onReachRef = useRef(onReach);
  onReachRef.current = onReach;
  const heldAt = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let frame = 0;
    let last = -1;

    const report = () => {
      frame = 0;
      if (heldAt.current !== null) {
        if (Math.abs(window.scrollY - heldAt.current) < LET_GO_PX) return;
        heldAt.current = null;
      }
      const box = list.getBoundingClientRect();
      // Beside the list the map covers nothing; above it, it covers its own height.
      const cover = coverRef.current?.getBoundingClientRect();
      const covered = cover && cover.right > box.left + 1 ? cover.bottom : 0;
      const free = window.innerHeight - covered;
      const first = covered + free * FIRST_AT;
      const sink = free * (LAST_AT - FIRST_AT);
      const progress = Math.min(1, Math.max(0, (first - box.top) / Math.max(1, box.height - sink)));
      const line = first + sink * progress;
      if (box.top > window.innerHeight || box.bottom < 0) return;

      const y = line - box.top;
      let reached = 0;
      const items = list.children;
      const lineHeight = parseFloat(getComputedStyle(list).lineHeight);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const across = (item.offsetLeft - list.offsetLeft) / box.width;
        if (item.offsetTop - list.offsetTop + across * lineHeight > y) break;
        reached = i;
      }
      if (reached !== last) {
        last = reached;
        onReachRef.current(reached);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(report);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [listRef, coverRef, dependency]);

  return () => {
    heldAt.current = window.scrollY;
  };
}
