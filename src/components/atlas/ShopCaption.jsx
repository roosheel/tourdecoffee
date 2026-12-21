import { useState } from "react";
import { runImages, runPath } from "../../lib/runs";
import { CLUB_NAME } from "../../content/site";

const BASE = import.meta.env.BASE_URL;

/** Shares the run's own page, or copies its address where there is no share sheet. */
function ShareButton({ run, shop }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = new URL(`${BASE}${runPath(run.id)}`, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${CLUB_NAME} run ${run.id}: ${shop.name}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // The visitor closed the share sheet, or the browser refused. Nothing to do.
    }
  };

  return (
    <button type="button" className="link" onClick={share}>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

/** What the map is showing: the shop, the run, and what to do with it. */
export default function ShopCaption({ shop, run, onSelectRun }) {
  return (
    <div className="shop-caption">
      <div className="shop-caption__top">
        <h3 className="shop-caption__name">{shop.name}</h3>
        {shop.runs.length > 1 && (
          <select
            className="picker picker--small"
            aria-label={`Visits to ${shop.name}`}
            value={run.id}
            onChange={(event) => onSelectRun(Number(event.target.value))}
          >
            {shop.runs.map((visit, i) => (
              <option key={visit.id} value={visit.id}>
                Visit {shop.runs.length - i} of {shop.runs.length}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="shop-caption__facts">
        {[shop.neighborhood, `${run.distance.toFixed(1)} mi`, run.date].filter(Boolean).join(", ")}
      </p>
      {run.note && <p className="shop-caption__facts">{run.note}</p>}
      <p className="shop-caption__links">
        {/* Keyed by run, so "Link copied" does not carry over to the next one. */}
        <ShareButton key={run.id} run={run} shop={shop} />
        <a className="link" href={`${BASE}${runImages(run.id).receipt}`} target="_blank" rel="noopener noreferrer">
          Receipt
        </a>
        {shop.instagram && (
          <a className="link" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        )}
        {shop.website && (
          <a className="link" href={shop.website} target="_blank" rel="noopener noreferrer">
            Website
          </a>
        )}
      </p>
    </div>
  );
}
