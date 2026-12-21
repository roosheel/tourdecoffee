import { useEffect, useRef, useState } from "react";
import { createAtlasPainter } from "../lib/atlasPainter";
import { between, easeInOut, easeOut, viewOf } from "../lib/camera";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const MOVE_MS = 700;
const DRAW_MS = 900;
const PADDING = 44;
const MAX_SCALE = 1.1;
const MAX_PIXEL_RATIO = 2;

const token = (style, name) => style.getPropertyValue(name).trim();

/**
 * Paints the atlas on the returned canvas ref. When `runIds` changes, the
 * camera travels from where it is to the new routes while they are drawn
 * out from the meeting point.
 */
export function useAtlas({ runIds, label, meetingSpot }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [data, setData] = useState(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let alive = true;
    Promise.all([
      import("../generated/emblem.json"),
      import("../generated/atlas.json"),
      document.fonts?.load("600 13px 'Montserrat Variable'"),
    ]).then(([emblem, atlas]) => alive && setData({ emblem: emblem.default, atlas: atlas.default }));
    return () => {
      alive = false;
    };
  }, []);

  // One painter per canvas. It repaints itself when the frame is resized.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return undefined;
    const style = getComputedStyle(canvas);
    const painter = createAtlasPainter(canvas, {
      ...data,
      meetingSpot,
      theme: {
        ink: token(style, "--ink"),
        paper: token(style, "--paper"),
        land: token(style, "--land"),
        park: token(style, "--park"),
        muted: token(style, "--muted"),
        accent: token(style, "--accent"),
        font: token(style, "--font-label"),
      },
    });
    const scene = { painter, view: null, lines: [], label: "", share: 1, size: null, frame: 0 };
    sceneRef.current = scene;

    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      scene.size = { width, height, padding: PADDING, maxScale: MAX_SCALE };
      painter.fit(width, height, Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
      if (scene.lines.length) {
        scene.view = viewOf(scene.lines, scene.size);
        painter.paint(scene);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(scene.frame);
      sceneRef.current = null;
    };
  }, [data, meetingSpot]);

  const chosen = runIds.join();
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene?.size) return undefined;
    const ids = new Set(chosen.split(",").map(Number));
    const lines = data.emblem.lines.filter((line) => ids.has(line.id)).map((line) => line.points);
    if (!lines.length) return undefined;

    const target = viewOf(lines, scene.size);
    const from = scene.view;
    Object.assign(scene, { lines, label });
    if (reducedMotion || !from) {
      Object.assign(scene, { view: target, share: 1 });
      scene.painter.paint(scene);
      return undefined;
    }

    const startedAt = performance.now();
    const step = (now) => {
      const elapsed = Math.max(0, now - startedAt);
      scene.view = between(from, target, easeInOut(Math.min(1, elapsed / MOVE_MS)));
      scene.share = easeOut(Math.min(1, elapsed / DRAW_MS));
      scene.painter.paint(scene);
      if (elapsed < DRAW_MS) scene.frame = requestAnimationFrame(step);
    };
    scene.frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(scene.frame);
  }, [chosen, label, data, reducedMotion]);

  return canvasRef;
}
