import { useState } from "react";
import { runImages, runPath, shopName } from "../../lib/runs";
import { CLUB_NAME } from "../../content/site";

const BASE = import.meta.env.BASE_URL;

/**
 * Share a run's own page, and open its receipt image. The page and both
 * images are generated at build time by scripts/publish.
 */
export default function ShareRun({ run }) {
  const [copied, setCopied] = useState(false);
  const url = new URL(`${BASE}${runPath(run.id)}`, window.location.origin).href;

  const share = async () => {
    const title = `${CLUB_NAME} run ${run.id}: ${shopName(run.name)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // The visitor closed the share sheet, or the browser refused. Nothing to do.
    }
  };

  return (
    <p className="run-detail__links">
      <button type="button" className="share-run" aria-live="polite" onClick={share}>
        <span className="link" aria-hidden={copied}>
          Share this run
        </span>
        <span className="link" aria-hidden={!copied}>
          Link copied
        </span>
      </button>
      <a
        className="link"
        href={`${BASE}${runImages(run.id).receipt}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Receipt image
      </a>
    </p>
  );
}
