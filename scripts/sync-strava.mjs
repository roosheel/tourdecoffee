#!/usr/bin/env node

/**
 * Strava → Tour de Coffee sync script
 *
 * Fetches Strava run activities titled "Tour de Coffee …", decodes their route
 * polylines, and rewrites src/data.js so the map stays up to date.
 *
 * src/data.js is regenerated from scratch on every run — Strava is the source
 * of truth for the run list. Shop details you write by hand live in
 * src/annotations.json (keyed by Strava activity id) and are merged back in.
 *
 * Usage:
 *   npm run sync              # uses summary polylines (fast, one API call)
 *   npm run sync -- --detailed # fetches full polylines per activity (slower, prettier routes)
 *
 * Photo links go to public/photos.json. The images stay on Strava's servers.
 *
 * Credentials come from a .env file at the project root, or from real
 * environment variables (that is how the scheduled GitHub Actions job passes
 * them; see .github/workflows/sync-strava.yml). The refresh token must carry
 * the `activity:read_all` scope — plain `read` cannot list activities.
 * Coffee-shop metadata (name, hood, stars, note) lives in src/annotations.json
 * and is merged in automatically — edit that file, not data.js.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DATA_PATH = join(ROOT, "src", "data.js");
const ROUTES_PATH = join(ROOT, "public", "routes.json");
const PHOTOS_PATH = join(ROOT, "public", "photos.json");
const ANNOTATIONS_PATH = join(ROOT, "src", "annotations.json");
const ENV_PATH = join(ROOT, ".env");

const DETAILED = process.argv.includes("--detailed");

// Strava has announced a move to https://api-v3.strava.com (available from
// January 4, 2027). When the old address is retired, change it here.
const STRAVA_API = "https://www.strava.com/api/v3";
const STRAVA_TOKEN_URL = "https://www.strava.com/oauth/token";

// Photos take one request per run, and Strava allows 100 reads per 15 minutes.
// Whatever is left over is picked up by the next sync.
const MAX_PHOTO_REQUESTS = 80;
const PHOTO_SIZE = 2048;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Tiny .env loader — no dependencies needed. The file is optional: a variable
 * that is already set in the environment (as in CI) is left alone.
 */
function loadEnv() {
  if (!existsSync(ENV_PATH)) return;
  for (const line of readFileSync(ENV_PATH, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

/** Decode a Google-encoded polyline string into [[lat, lng], …]. */
function decodePolyline(encoded) {
  const coords = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let b;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coords.push([
      Math.round((lat / 1e5) * 1e6) / 1e6,
      Math.round((lng / 1e5) * 1e6) / 1e6,
    ]);
  }
  return coords;
}

/** Format an ISO date string like "Feb 14, 2026". */
function formatDate(iso) {
  const d = new Date(iso);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** Short date without year, e.g. "Feb 14". */
function shortDate(iso) {
  const d = new Date(iso);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

// ---------------------------------------------------------------------------
// Strava API (uses curl for environments where Node fetch is restricted)
// ---------------------------------------------------------------------------

function curlJson(url, { method = "GET", headers = {}, body } = {}) {
  const args = ["curl", "-s", "-X", method];
  for (const [k, v] of Object.entries(headers)) {
    args.push("-H", `${k}: ${v}`);
  }
  if (body) {
    args.push("-H", "Content-Type: application/json", "-d", JSON.stringify(body));
  }
  args.push(url);
  const out = execSync(args.map((a) => `'${a.replace(/'/g, "'\\''")}'`).join(" "), {
    encoding: "utf-8",
    maxBuffer: 50 * 1024 * 1024,
  });
  return JSON.parse(out);
}

async function refreshAccessToken() {
  const { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN } =
    process.env;
  if (!STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_REFRESH_TOKEN) {
    console.error(
      "Missing one or more of STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN.\n" +
        "  Locally: cp .env.example .env and fill in the values.\n" +
        "  In GitHub Actions: add them as repository secrets."
    );
    process.exit(1);
  }

  const data = curlJson(STRAVA_TOKEN_URL, {
    method: "POST",
    body: {
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      refresh_token: STRAVA_REFRESH_TOKEN,
      grant_type: "refresh_token",
    },
  });

  if (data.errors) {
    throw new Error(`Token refresh failed: ${JSON.stringify(data)}`);
  }

  // Strava may rotate the refresh token — persist it back to .env
  if (data.refresh_token && data.refresh_token !== STRAVA_REFRESH_TOKEN) {
    if (existsSync(ENV_PATH)) {
      const envContent = readFileSync(ENV_PATH, "utf-8").replace(
        /STRAVA_REFRESH_TOKEN=.*/,
        `STRAVA_REFRESH_TOKEN=${data.refresh_token}`
      );
      writeFileSync(ENV_PATH, envContent);
      console.log("  ↳ Strava rotated your refresh token — .env updated.");
    } else {
      // No .env means CI, which has nowhere to keep the new token and must
      // never print it. This sync still works; the next one may not.
      console.warn(
        "::warning title=Strava refresh token rotated::Strava issued a new refresh token " +
          "that this job cannot store. If the next sync fails to authenticate, re-authorize " +
          "(steps in .env.example) and update the STRAVA_REFRESH_TOKEN secret."
      );
    }
  }

  return data.access_token;
}

/** Fetch the activities list (runs with polylines). */
function fetchActivities(token, page = 1, perPage = 50) {
  const url = `${STRAVA_API}/athlete/activities?page=${page}&per_page=${perPage}`;
  return curlJson(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** Fetch a single activity's detailed polyline. */
function fetchDetailedPolyline(token, activityId) {
  try {
    const data = curlJson(`${STRAVA_API}/activities/${activityId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.map?.polyline || null;
  } catch {
    return null; // fall back to summary
  }
}

/**
 * Photo links for every run, keyed by Strava activity id. A run is only asked
 * about again when its photo count changes. Photos carry a GPS location in the
 * API; it is deliberately not kept, because photos.json is public.
 */
function syncPhotos(token, activities) {
  const known = existsSync(PHOTOS_PATH) ? JSON.parse(readFileSync(PHOTOS_PATH, "utf-8")) : {};
  const photos = {};
  let requests = 0;
  let waiting = 0;
  let refused = false;

  for (const { id, total_photo_count: count } of activities) {
    // Strava's activity list sometimes reports no photos for a run that has
    // them, so a missing count never removes photos that are already known.
    if (known[id]) photos[id] = known[id];
    if (!count || known[id]?.count === count) continue;
    if (refused || requests >= MAX_PHOTO_REQUESTS) {
      waiting++;
      continue;
    }

    requests++;
    const found = curlJson(
      `${STRAVA_API}/activities/${id}/photos?size=${PHOTO_SIZE}&photo_sources=true`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!Array.isArray(found)) {
      console.warn(`  ↳ Strava refused a photo request: ${found.message}`);
      refused = true;
      waiting++;
      continue;
    }
    photos[id] = {
      count,
      items: found
        .filter((photo) => !photo.video_url && photo.urls?.[PHOTO_SIZE])
        .sort((a, b) => a.created_at_local.localeCompare(b.created_at_local))
        .map((photo) => photo.urls[PHOTO_SIZE]),
    };
  }

  writeFileSync(PHOTOS_PATH, JSON.stringify(photos));
  console.log(`Photos: ${requests} runs checked, ${Object.keys(photos).length} runs in public/photos.json`);
  if (waiting > 0) {
    console.log(`  ↳ ${waiting} runs still to fetch. Sync again in 15 minutes for the next batch.`);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  loadEnv();

  // 1. Auth
  console.log("Refreshing Strava access token…");
  const token = await refreshAccessToken();

  // 2. Fetch activities (paginate to get all)
  console.log("Fetching activities…");
  let allActivities = [];
  let page = 1;
  while (true) {
    const batch = await fetchActivities(token, page, 100);
    if (!Array.isArray(batch)) {
      // Strava answers with an object, not a list, when the token lacks scope.
      const missingScope = JSON.stringify(batch).includes("activity:read_permission");
      throw new Error(
        missingScope
          ? "Strava rejected the activity list: the refresh token only has `read` scope.\n" +
            "  Re-authorize with `activity:read_all` and swap the new refresh token into .env:\n" +
            "  https://www.strava.com/oauth/authorize?client_id=" +
            process.env.STRAVA_CLIENT_ID +
            "&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all"
          : `Unexpected response from Strava: ${JSON.stringify(batch)}`
      );
    }
    if (batch.length === 0) break;
    allActivities = allActivities.concat(batch);
    if (batch.length < 100) break;
    page++;
  }

  // Only runs explicitly titled "Tour de Coffee …" — a looser keyword match
  // pulls in unrelated activities that merely mention coffee or a tour.
  const TDC_TITLE = /tour de coffee/i;
  const named = allActivities.filter((a) => TDC_TITLE.test(a.name));
  const runActivities = named.filter(
    (a) => a.type === "Run" && a.map?.summary_polyline
  );

  console.log(
    `Scanned ${allActivities.length} activities → ${named.length} titled "Tour de Coffee" → ` +
      `${runActivities.length} runs with route data`
  );
  const skipped = named.length - runActivities.length;
  if (skipped > 0) {
    console.log(`  ↳ skipped ${skipped} (not a Run, or no GPS route recorded)`);
  }

  if (runActivities.length === 0) {
    console.error(
      "No matching runs found — refusing to overwrite src/data.js with an empty set."
    );
    process.exit(1);
  }

  // 3. Optionally fetch detailed polylines
  if (DETAILED) {
    console.log("Fetching detailed polylines (this may take a moment)…");
    for (const activity of runActivities) {
      const detailed = await fetchDetailedPolyline(token, activity.id);
      if (detailed) {
        activity._detailedPolyline = detailed;
      }
    }
  }

  // 4. Load existing annotations
  let annotations = {};
  if (existsSync(ANNOTATIONS_PATH)) {
    annotations = JSON.parse(readFileSync(ANNOTATIONS_PATH, "utf-8"));
  }

  // 5. Build run objects. The array stays newest-first (that's the order the
  // journal lists them in), but run numbers count up chronologically, so the
  // very first Tour de Coffee is #1 and the latest is #N.
  runActivities.sort(
    (a, b) => new Date(b.start_date_local) - new Date(a.start_date_local)
  );

  const runs = runActivities.map((activity, idx) => {
    const polyline = activity._detailedPolyline || activity.map.summary_polyline;
    const route = decodePolyline(polyline);
    const shopCoords = route[route.length - 1]; // end of route = the coffee shop
    const distanceMiles = +(activity.distance / 1609.344).toFixed(1);
    const ann = annotations[String(activity.id)] || {};

    return {
      id: runActivities.length - idx,
      stravaId: activity.id,
      date: formatDate(activity.start_date_local),
      name: ann.name || activity.name,
      hood: ann.hood || "",
      distance: distanceMiles,
      movingTime: activity.moving_time, // seconds, without stops
      stars: ann.stars || 0,
      note: ann.note || "",
      shopCoords,
      route,
      photos: ann.photos || 0,
      ig: ann.ig || "",
      website: ann.website || "",
    };
  });

  // 6. Derive coffeeLog
  const coffeeLog = runs.map((r) => ({
    n: r.name,
    h: r.hood,
    d: r.distance,
    s: r.stars,
    t: r.note,
    dt: shortDate(
      runActivities.find((a) => a.id === r.stravaId).start_date_local
    ),
  }));

  // 7. Write src/data.js (metadata) + src/routes.json (heavy route geometry).
  // Route polylines are hundreds of KB each; keeping them out of the JS module
  // means data.js stays small and the map's geometry is fetched lazily by the
  // Journal component instead of shipping in the initial bundle.
  const routesMap = {};
  const runsMeta = runs.map(({ route, ...meta }) => {
    routesMap[meta.id] = route;
    return meta;
  });
  writeFileSync(ROUTES_PATH, JSON.stringify(routesMap));
  console.log(`Wrote ${Object.keys(routesMap).length} route geometries to public/routes.json`);

  const stamp = `// Auto-synced from Strava — last updated ${new Date().toISOString()}\n`;
  const body = `// Manual annotations: edit src/annotations.json and re-run \`npm run sync\`
// Route geometry lives in public/routes.json (loaded lazily by the map).
// Club facts that are not Strava data (schedule, links, meeting point)
// live in src/content/club.js. Do not add them here: this file is rewritten.

// Run data synced from Strava (route geometry is in routes.json, keyed by id)
export const runs = ${JSON.stringify(runsMeta, null, 2)};

// Coffee log (derived from runs)
export const coffeeLog = ${JSON.stringify(coffeeLog, null, 2)};
`;

  // The stamp is the first line. When everything after it is unchanged, the
  // file is left alone, so a sync that finds no new runs produces no diff.
  const previous = existsSync(DATA_PATH) ? readFileSync(DATA_PATH, "utf-8") : "";
  if (previous.slice(previous.indexOf("\n") + 1) === body) {
    console.log(`No changes: src/data.js already holds these ${runs.length} runs.`);
  } else {
    writeFileSync(DATA_PATH, stamp + body);
    console.log(`Wrote ${runs.length} runs to src/data.js`);
  }

  // 8. Photos
  syncPhotos(token, runActivities);

  // 9. Scaffold annotations for new runs
  let newCount = 0;
  for (const r of runs) {
    const key = String(r.stravaId);
    if (!annotations[key]) {
      annotations[key] = {
        name: r.name,
        hood: "",
        stars: 0,
        note: "",
        photos: 0,
        ig: "",
        website: "",
      };
      newCount++;
    }
  }
  if (newCount > 0) {
    writeFileSync(ANNOTATIONS_PATH, JSON.stringify(annotations, null, 2) + "\n");
    console.log(
      `Added ${newCount} new entries to src/annotations.json — fill in shop details there.`
    );
  }

  console.log("\nDone! Run `npm run dev` to preview.");
}

main().catch((err) => {
  console.error("Sync failed:", err.message);
  process.exit(1);
});
