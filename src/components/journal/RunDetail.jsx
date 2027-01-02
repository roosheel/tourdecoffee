import { MapPin } from "lucide-react";
import CupRating from "../ui/CupRating";
import ShareRun from "./ShareRun";
import { shopName } from "../../lib/runs";

/** Everything known about the selected run and the shop it ended at. */
export default function RunDetail({ run, totalRuns, shop, otherVisits, onSelectRun }) {
  return (
    <aside className="run-detail" aria-label="Selected run">
      <header className="run-detail__header">
        <p className="label label--muted">Destination</p>
        <h3 className="run-detail__name">{shopName(run.name)}</h3>
        {run.hood && (
          <p className="run-detail__hood">
            <MapPin size={13} aria-hidden="true" /> {run.hood}
          </p>
        )}
        <CupRating value={run.rating} size={22} scale />
      </header>

      <dl className="run-detail__facts">
        <div>
          <dt className="label label--muted">Date</dt>
          <dd>{run.date}</dd>
        </div>
        <div>
          <dt className="label label--muted">Distance</dt>
          <dd>{run.distance} mi</dd>
        </div>
        <div>
          <dt className="label label--muted">Run</dt>
          <dd>
            #{run.id} of {totalRuns}
          </dd>
        </div>
      </dl>

      {run.note && <blockquote className="run-detail__note">&ldquo;{run.note}&rdquo;</blockquote>}

      {(shop.instagram || shop.website) && (
        <p className="run-detail__links">
          {shop.instagram && (
            <a
              className="link"
              href={`https://instagram.com/${shop.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{shop.instagram}
            </a>
          )}
          {shop.website && (
            <a className="link" href={shop.website} target="_blank" rel="noopener noreferrer">
              Website
            </a>
          )}
        </p>
      )}

      {/* Keyed by run, so "Link copied" does not carry over to the next run. */}
      <ShareRun key={run.id} run={run} />

      {otherVisits.length > 0 && (
        <div className="run-detail__visits">
          <p className="label label--muted">Also visited</p>
          <ul>
            {otherVisits.map((visit) => (
              <li key={visit.id}>
                <button type="button" className="link" onClick={() => onSelectRun(visit)}>
                  Run #{visit.id}, {visit.date}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="run-detail__hint">
        Select a run number to explore. Hover a pin to see every visit to that shop.
      </p>
    </aside>
  );
}
