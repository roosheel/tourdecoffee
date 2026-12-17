import { useEffect, useRef, useState } from "react";
import { useEmblemDrawing } from "./useEmblemDrawing";

const DRAW_MS = 6000;

/**
 * State for the hero emblem: loads the drawing data (derived at build
 * time, served in its own chunk) and runs the draw-on animation.
 * The drawing and its tally are separate components that share this state.
 */
export function useEmblem() {
  const [emblem, setEmblem] = useState(null);
  const [line, setLine] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => {
    let alive = true;
    import("../generated/emblem.json").then((module) => alive && setEmblem(module.default));
    return () => {
      alive = false;
    };
  }, []);

  const { replay, done } = useEmblemDrawing(canvasRef, emblem, {
    duration: DRAW_MS,
    onLine: setLine,
  });

  return { emblem, canvasRef, line, done, replay };
}
