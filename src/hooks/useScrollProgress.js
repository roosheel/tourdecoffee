import { useEffect, useRef } from "react";
import { trackProgress } from "../lib/opening";

/**
 * Reports how far the page has scrolled through a pinned track, from 0 to 1.
 * `trackRef` is the tall element; `stageRef` is the sticky element inside it.
 * `onProgress(progress)` runs at most once per frame, and once at the start.
 * It is called directly, not through React state, so it can write styles
 * and paint a canvas without a render per frame.
 */
export function useScrollProgress(trackRef, stageRef, onProgress, enabled = true) {
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!enabled || !track || !stage) return undefined;

    let frame = 0;
    const report = () => {
      frame = 0;
      const { top, height } = track.getBoundingClientRect();
      onProgressRef.current(trackProgress(top, height, stage.offsetHeight));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(report);
    };

    report();
    window.addEventListener("scroll", schedule, { passive: true });
    // The stage changes size on rotation and when a phone's toolbars move.
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [trackRef, stageRef, enabled]);
}
