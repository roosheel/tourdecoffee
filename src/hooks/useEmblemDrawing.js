import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { indexSegments, lineAt, paintSegments } from "../lib/emblemPainter";

const MAX_PIXEL_RATIO = 2;
const INK_WIDTH_PX = 1;
const ACCENT_WIDTH_PX = 2;
const INK_ALPHA = 0.32;

// Fast start, gentle finish.
const easeOut = (t) => 1 - (1 - t) ** 2.4;

/**
 * Draws the emblem on `canvasRef` in date order over `duration` ms.
 * `onLine(lineNumber)` reports the line being drawn, for the tally.
 * With reduced motion the finished drawing appears at once.
 * Returns { replay, done }.
 */
export function useEmblemDrawing(canvasRef, emblem, { duration, onLine }) {
  const reducedMotion = usePrefersReducedMotion();
  const [playCount, setPlayCount] = useState(0);
  const [done, setDone] = useState(false);
  const onLineRef = useRef(onLine);
  onLineRef.current = onLine;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !emblem) return undefined;

    const ctx = canvas.getContext("2d");
    const index = indexSegments(emblem);
    const lastLine = emblem.lines.length - 1;
    const tokens = getComputedStyle(canvas);
    const ink = tokens.getPropertyValue("--ink").trim();
    const accent = tokens.getPropertyValue("--accent").trim();
    let scale = 1;
    let drawn = 0;
    let frame = 0;

    // The newest run is the one line in the accent color.
    const styleFor = (line) =>
      line === lastLine
        ? { color: accent, width: ACCENT_WIDTH_PX / scale, alpha: 1 }
        : { color: ink, width: INK_WIDTH_PX / scale, alpha: INK_ALPHA };

    const paintTo = (target) => {
      paintSegments(ctx, emblem, index, drawn, target, styleFor);
      drawn = target;
      onLineRef.current?.(lineAt(index, Math.max(0, drawn - 1)));
    };

    // Match the canvas bitmap to its CSS box, then redraw what was there.
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const { width } = canvas.getBoundingClientRect();
      if (width === 0) return;
      scale = width / emblem.width;
      canvas.width = Math.round(emblem.width * scale * ratio);
      canvas.height = Math.round(emblem.height * scale * ratio);
      ctx.setTransform(scale * ratio, 0, 0, scale * ratio, 0, 0);
      const restore = drawn;
      drawn = 0;
      paintTo(restore);
    };

    const finish = () => {
      paintTo(index.total);
      setDone(true);
    };

    setDone(false);
    resize();
    drawn = 0;
    ctx.clearRect(0, 0, emblem.width, emblem.height);

    if (reducedMotion) {
      finish();
    } else {
      const startedAt = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        if (progress === 1) return finish();
        paintTo(Math.floor(easeOut(progress) * index.total));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [canvasRef, emblem, duration, reducedMotion, playCount]);

  const replay = useCallback(() => setPlayCount((count) => count + 1), []);
  return { replay, done };
}
