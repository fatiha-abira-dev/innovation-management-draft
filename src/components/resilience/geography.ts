export type GeoPosition = [number, number];
export type GeoGeometry =
  | { type: 'Point'; coordinates: GeoPosition }
  | { type: 'Polygon'; coordinates: GeoPosition[][] }
  | { type: 'MultiPolygon'; coordinates: GeoPosition[][][] };
export type GeoFeature = {
  type: 'Feature';
  properties: { iso3: string; name: string };
  geometry: GeoGeometry;
};

let countryGeometryPromise: Promise<GeoFeature[]> | null = null;

/** Load the local, version-pinned Natural Earth bundle only when a map is mounted. */
export function loadCountryGeometry(): Promise<GeoFeature[]> {
  if (!countryGeometryPromise) {
    countryGeometryPromise = fetch(`${import.meta.env.BASE_URL}data/geography/natural-earth-110m-countries.json`)
      .then(response => {
        if (!response.ok) throw new Error(`Geographic data returned ${response.status}`);
        return response.json() as Promise<{ features: GeoFeature[] }>;
      })
      .then(data => data.features)
      .catch(error => {
        countryGeometryPromise = null;
        throw error;
      });
  }
  return countryGeometryPromise;
}

const RAD = Math.PI / 180;
const SQRT3 = Math.sqrt(3);
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const EQUAL_EARTH_X_MAX = (2 * SQRT3 * Math.PI) / (3 * A1);
const THETA_MAX = Math.asin(SQRT3 / 2);
const EQUAL_EARTH_Y_MAX = THETA_MAX * (A1 + A2 * THETA_MAX ** 2 + A3 * THETA_MAX ** 6 + A4 * THETA_MAX ** 8);

/** Equal Earth projection in a 1000 × 520 world-map coordinate system. */
export function projectEqualEarth([longitude, latitude]: GeoPosition): [number, number] {
  const phi = Math.max(-89.999, Math.min(89.999, latitude)) * RAD;
  const lambda = longitude * RAD;
  const theta = Math.asin((SQRT3 / 2) * Math.sin(phi));
  const theta2 = theta * theta;
  const denominator = 3 * (9 * A4 * theta2 ** 4 + 7 * A3 * theta2 ** 3 + 3 * A2 * theta2 + A1);
  const x = (2 * SQRT3 * lambda * Math.cos(theta)) / denominator;
  const y = theta * (A1 + A2 * theta2 + A3 * theta2 ** 3 + A4 * theta2 ** 4);
  return [500 + (x / EQUAL_EARTH_X_MAX) * 492, 260 - (y / EQUAL_EARTH_Y_MAX) * 244];
}

export function polygonRings(geometry: GeoGeometry): GeoPosition[][] {
  if (geometry.type === 'Point') return [];
  return geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
}

export function projectedGeometry(feature: GeoFeature): { path: string; bounds: [number, number, number, number]; center: [number, number] } {
  const points: [number, number][] = feature.geometry.type === 'Point'
    ? [projectEqualEarth(feature.geometry.coordinates)]
    : [];
  const commands: string[] = [];
  for (const ring of polygonRings(feature.geometry)) {
    if (ring.length < 3) continue;
    const projected = ring.map(point => projectEqualEarth(point));
    points.push(...projected);
    commands.push(`M${projected.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}Z`);
  }
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const bounds: [number, number, number, number] = points.length
    ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
    : [0, 0, 0, 0];
  return { path: commands.join(''), bounds, center: [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2] };
}

const normalizeDegrees = (value: number) => ((value + 540) % 360) - 180;

/** Visible country-border strokes for the hero's orthographic globe. */
export function orthographicOutline(feature: GeoFeature, cx: number, cy: number, radius: number, centerLon = 5, centerLat = 18): string {
  const phi0 = centerLat * RAD;
  const lambda0 = centerLon * RAD;
  const commands: string[] = [];
  for (const ring of polygonRings(feature.geometry)) {
    if (ring.length < 2) continue;
    let active = false;
    let previous: [number, number] | null = null;
    for (let i = 0; i < ring.length; i += 1) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const deltaLon = normalizeDegrees(b[0] - a[0]);
      const steps = Math.max(2, Math.ceil(Math.max(Math.abs(deltaLon), Math.abs(b[1] - a[1])) / 5));
      for (let step = 0; step <= steps; step += 1) {
        if (i > 0 && step === 0) continue;
        const t = step / steps;
        const latitude = (a[1] + (b[1] - a[1]) * t) * RAD;
        const longitude = (a[0] + deltaLon * t) * RAD;
        const delta = longitude - lambda0;
        const visibility = Math.sin(phi0) * Math.sin(latitude) + Math.cos(phi0) * Math.cos(latitude) * Math.cos(delta);
        if (visibility < 0) {
          active = false;
          previous = null;
          continue;
        }
        const x = cx + radius * Math.cos(latitude) * Math.sin(delta);
        const y = cy - radius * (Math.cos(phi0) * Math.sin(latitude) - Math.sin(phi0) * Math.cos(latitude) * Math.cos(delta));
        if (!active || !previous) commands.push(`M${x.toFixed(2)},${y.toFixed(2)}`);
        else commands.push(`L${x.toFixed(2)},${y.toFixed(2)}`);
        active = true;
        previous = [x, y];
      }
    }
  }
  return commands.join('');
}
