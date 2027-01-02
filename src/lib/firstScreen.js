/**
 * Resolves when the page has loaded and the browser is idle, or as soon as
 * the visitor scrolls, whichever comes first.
 */
export function firstScreenDone() {
  return new Promise((resolve) => {
    window.addEventListener("scroll", resolve, { once: true, passive: true });
    const whenIdle = () =>
      // Safari has no requestIdleCallback.
      window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 2000 }) : setTimeout(resolve, 200);
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
  });
}
