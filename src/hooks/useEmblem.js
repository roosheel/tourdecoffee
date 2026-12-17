import { useCallback, useEffect, useRef, useState } from "react";
import { createEmblemPainter } from "../lib/emblemPainter";

const MAX_PIXEL_RATIO = 2;

/**
 * State for the emblem: loads the drawing data (derived at build time,
 * served in its own chunk) and paints it on `canvasRef`.
 *
 * `drawTo(fraction)` shows that share of the drawing, 0 to 1, in the order
 * the runs happened. The caller owns the clock: the opening drives it from
 * scroll. `line` is the run the drawing has reached, for the tally, and
 * `status` is "waiting" (nothing drawn), "drawing" or "done".
 */
export function useEmblem() {
  const [emblem, setEmblem] = useState(null);
  const [line, setLine] = useState(0);
  const [status, setStatus] = useState("waiting");
  const canvasRef = useRef(null);
  const painterRef = useRef(null);
  const fractionRef = useRef(0);

  useEffect(() => {
    let alive = true;
    import("../generated/emblem.json").then((module) => alive && setEmblem(module.default));
    return () => {
      alive = false;
    };
  }, []);

  const drawTo = useCallback((fraction) => {
    fractionRef.current = fraction;
    const painter = painterRef.current;
    if (!painter) return;
    setLine(painter.paint(fraction * painter.total));
    setStatus(fraction <= 0 ? "waiting" : fraction >= 1 ? "done" : "drawing");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !emblem) return undefined;

    const tokens = getComputedStyle(canvas);
    const painter = createEmblemPainter(canvas, emblem, {
      ink: tokens.getPropertyValue("--ink").trim(),
      accent: tokens.getPropertyValue("--accent").trim(),
    });
    const fit = () =>
      painter.fit(
        canvas.getBoundingClientRect().width,
        Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      );

    painterRef.current = painter;
    fit();
    // The page may already be part-way through the drawing (a reload, or
    // data that arrived after the first scroll).
    drawTo(fractionRef.current);

    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      painterRef.current = null;
    };
  }, [emblem, drawTo]);

  return { emblem, canvasRef, line, status, drawTo };
}
