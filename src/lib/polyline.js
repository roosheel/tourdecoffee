// Google's encoded polyline format: a route as a short string. Strava sends
// routes this way, and the site sends them to the browser this way.

const PRECISION = 1e5;

const encodeNumber = (value) => {
  let rest = value < 0 ? ~(value << 1) : value << 1;
  let text = "";
  while (rest >= 0x20) {
    text += String.fromCharCode((0x20 | (rest & 0x1f)) + 63);
    rest >>= 5;
  }
  return text + String.fromCharCode(rest + 63);
};

/** [[lat, lng], ...] as an encoded string, to five decimal places. */
export function encodePolyline(points) {
  let previous = [0, 0];
  return points
    .map((point) => {
      const now = point.map((degrees) => Math.round(degrees * PRECISION));
      const text = encodeNumber(now[0] - previous[0]) + encodeNumber(now[1] - previous[1]);
      previous = now;
      return text;
    })
    .join("");
}

/** The points of an encoded string: [[lat, lng], ...]. */
export function decodePolyline(encoded) {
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
