import type { Coordinate, Site } from '../types/models';

const EARTH_RADIUS_M = 6371000;
const toRad = (v: number) => (v * Math.PI) / 180;

export function distanceMeters(a: Coordinate, b: Pick<Site, 'latitude' | 'longitude'>): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export function validateFix(fix: Coordinate, site: Site): { ok: boolean; reason?: string; distance: number } {
  const distance = distanceMeters(fix, site);
  if (fix.accuracy > 100) return { ok: false, reason: 'accuracy', distance };
  if (distance > site.radiusMeters) return { ok: false, reason: 'outside-geofence', distance };
  return { ok: true, distance };
}
