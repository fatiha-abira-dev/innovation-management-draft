import type { ResilienceCountry } from './resilience';
import { MEMBER_STATES } from './resilience';
import worldCountries from './world-countries.json';
import { countryProfileUrl } from './resilience-links';

export type Region = ResilienceCountry['region'];

export type WorldFeature = {
  id: string;
  type: 'Feature';
  properties: { name: string };
  geometry: { type: string; coordinates: unknown };
};

const WORLD = worldCountries as { type: string; features: WorldFeature[] };

// Approximate centroids / small polygons for member states missing from the
// simplified world boundary file (public domain Natural Earth-derived geometry).
// These are small island nations; approximate placement keeps them selectable.
// Coordinates are [longitude, latitude] in degrees.
const FALLBACK_GEOMETRIES: Record<string, { type: string; coordinates: unknown }> = {
  BHR: {
    type: 'Polygon',
    coordinates: [[
      [50.50, 26.18], [50.70, 26.18], [50.70, 26.00], [50.50, 26.00], [50.50, 26.18],
    ]],
  },
  COM: {
    type: 'Polygon',
    coordinates: [[
      [43.35, -11.80], [43.55, -11.80], [43.55, -12.00], [43.35, -12.00], [43.35, -11.80],
    ]],
  },
  MDV: {
    type: 'Polygon',
    coordinates: [[
      [73.05, 3.35], [73.35, 3.35], [73.35, 3.05], [73.05, 3.05], [73.05, 3.35],
    ]],
  },
};

const BY_ID = new Map<string, WorldFeature>();
for (const feature of WORLD.features) {
  BY_ID.set(feature.id, feature);
}

const BY_NAME = new Map<string, WorldFeature>();
for (const feature of WORLD.features) {
  BY_NAME.set(feature.properties.name.toLowerCase(), feature);
}

// Exclude Antarctica and dependencies from the drawn world map.
const EXCLUDED_IDS = new Set(['ATA', 'ATF']);

export function getWorldFeature(iso3: string): WorldFeature | undefined {
  const upper = iso3.toUpperCase();
  return BY_ID.get(upper) ?? BY_NAME.get(MEMBER_STATES.find(c => c.iso3 === upper)?.name.toLowerCase() ?? '');
}

export function getCountryFeature(iso3: string): { type: string; coordinates: unknown } | undefined {
  const feature = getWorldFeature(iso3);
  if (feature) return feature.geometry;
  return FALLBACK_GEOMETRIES[iso3.toUpperCase()];
}

export function getMemberFeature(iso3: string): { type: string; coordinates: unknown } | undefined {
  return getCountryFeature(iso3);
}

export function isMember(iso3: string): boolean {
  return MEMBER_STATES.some(c => c.iso3 === iso3.toUpperCase());
}

export function memberIso3s(): string[] {
  return MEMBER_STATES.map(c => c.iso3);
}

export function memberCount(): number {
  return MEMBER_STATES.length;
}

export function countryName(iso3: string, t: (key: string) => string): string {
  return t(`r.country.${iso3.toUpperCase()}`) || iso3.toUpperCase();
}

export function regionLabel(region: Region, t: (key: any) => string): string {
  return t(`r.region.${region}`) || region;
}

export const REGIONS: Region[] = ['African', 'Arab', 'Asian', 'Americas'];

export function membersByRegion(region: Region): ResilienceCountry[] {
  return MEMBER_STATES.filter(c => c.region === region);
}

export function countryProfileLink(iso3: string): string {
  return countryProfileUrl(iso3);
}

// Simple equirectangular projection helpers used by the map renderer.
export function project(lon: number, lat: number): [number, number] {
  return [lon, -lat];
}

export function ringCoordinates(coords: unknown[]): string {
  let d = '';
  let first = true;
  for (const point of coords as [number, number][]) {
    const [x, y] = project(point[0], point[1]);
    d += `${first ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `;
    first = false;
  }
  d += 'Z';
  return d;
}

export function featurePathString(geometry: { type: string; coordinates: unknown }): string {
  const { type, coordinates } = geometry;
  if (type === 'Polygon') {
    return (coordinates as unknown[][][]).map(ring => ringCoordinates(ring)).join(' ');
  }
  if (type === 'MultiPolygon') {
    return (coordinates as unknown[][][][]).map(polygon =>
      (polygon as unknown[][]).map(ring => ringCoordinates(ring)).join(' '),
    ).join(' ');
  }
  return '';
}

export function featureCentroid(geometry: { type: string; coordinates: unknown }): [number, number] | null {
  const { type, coordinates } = geometry;
  let points: [number, number][] = [];
  if (type === 'Polygon') {
    points = (coordinates as unknown[][])[0] as [number, number][];
  } else if (type === 'MultiPolygon') {
    const polys = coordinates as unknown[][][];
    let largest: unknown[][] = (polys[0] as unknown[][]) ?? [];
    for (const poly of polys) {
      const candidate = poly as unknown[][];
      if (candidate.length > largest.length) largest = candidate;
    }
    points = (largest[0] as unknown[]).map(p => p as [number, number]);
  }
  if (!points.length) return null;
  let sx = 0, sy = 0;
  for (const [x, y] of points) { sx += x; sy += y; }
  return [sx / points.length, sy / points.length];
}

export function drawnWorldFeatures(): { iso3: string; feature: WorldFeature }[] {
  const out: { iso3: string; feature: WorldFeature }[] = [];
  for (const feature of WORLD.features) {
    if (EXCLUDED_IDS.has(feature.id)) continue;
    out.push({ iso3: feature.id, feature });
  }
  for (const iso3 of Object.keys(FALLBACK_GEOMETRIES)) {
    if (!BY_ID.has(iso3)) out.push({ iso3, feature: { id: iso3, type: 'Feature', properties: { name: iso3 }, geometry: FALLBACK_GEOMETRIES[iso3] } });
  }
  return out;
}
