// ─── Sync+ Engine: Smart Restaurant Availability ("Beat-the-Rush Radar") ───
// Combines kitchen-load telemetry (KOT volume + rider density) with
// dish-level vector similarity to suggest true culinary equivalents
// when a restaurant is closed or bottlenecked.

import type { MenuItem, RestaurantWithTelemetry, SmartAlternative, CartItem } from '../types';
import { restaurants, getMenuForRestaurant } from '../data/restaurants';

export const RUSH_THRESHOLD_MIN = 40; // effective wait beyond which we warn
export const HIGH_RUSH_THRESHOLD_MIN = 55;

/** Effective delivery wait: base time + kitchen-load penalty − rider-density relief */
export function effectiveWaitMinutes(r: RestaurantWithTelemetry): number {
  if (!r.isOpen) return Infinity;
  const loadPenalty = Math.max(0, (r.kitchen.kotVolume - 10) * 1.2);
  const riderRelief = Math.min(6, r.kitchen.riderDensity * 0.5);
  return Math.max(5, Math.round(r.deliveryTime + loadPenalty - riderRelief));
}

export function isRushHour(r: RestaurantWithTelemetry): boolean {
  return effectiveWaitMinutes(r) >= RUSH_THRESHOLD_MIN;
}

/** Peak detection by local clock (12–2 PM and 7–9 PM) */
export function isPeakTime(now = new Date()): boolean {
  const h = now.getHours() + now.getMinutes() / 60;
  return (h >= 12 && h < 14) || (h >= 19 && h < 21);
}

// ─── Dish-level vector similarity ───────────────────────────────────
// Jaccard similarity over ingredient sets, weighted by spice & meal-type match.
export function dishSimilarity(a: MenuItem, b: MenuItem): number {
  if (!a.vector || !b.vector) return 0;
  const vecB = b.vector;
  const setA = new Set(a.vector.ingredients.map((i) => i.toLowerCase()));
  const setB = new Set(vecB.ingredients.map((i) => i.toLowerCase()));
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  setA.forEach((i) => {
    if (setB.has(i)) intersection++;
  });
  const union = new Set([...setA, ...setB]).size;
  const jaccard = intersection / union;

  // exact same dish class boost (e.g., both biryanis)
  const sameClass =
    (a.name.toLowerCase().includes('biryani') && b.name.toLowerCase().includes('biryani')) ||
    (a.name.toLowerCase().includes('dosa') && b.name.toLowerCase().includes('dosa')) ||
    (a.name.toLowerCase().includes('burger') && b.name.toLowerCase().includes('burger')) ||
    (a.name.toLowerCase().includes('shawarma') && b.name.toLowerCase().includes('shawarma')) ||
    (a.name.toLowerCase().includes('curry') && b.name.toLowerCase().includes('curry')) ||
    (a.name.toLowerCase().includes('noodle') && b.name.toLowerCase().includes('noodle')) ||
    (a.name.toLowerCase().includes('paneer') && b.name.toLowerCase().includes('paneer'))
      ? 0.25
      : 0;

  const spiceGap = Math.abs(a.vector.spiceLevel - vecB.spiceLevel);
  const spiceScore = 1 - spiceGap / 3; // 1 = same spice level

  const mealOverlap =
    a.vector.mealTypes.filter((m) => vecB.mealTypes.includes(m)).length > 0 ? 1 : 0.5;

  const vegMatch = a.isVeg === b.isVeg ? 1 : 0.55;

  const priceGap = Math.abs(a.price - b.price) / Math.max(a.price, b.price, 1);
  const priceScore = 1 - priceGap;

  return (
    jaccard * 0.4 + sameClass + spiceScore * 0.15 + mealOverlap * 0.1 + vegMatch * 0.1 + priceScore * 0.1
  );
}

/** Best dish match for `source` among an alternative restaurant's menu */
export function findMatchingDish(source: MenuItem, altRestaurantId: string): MenuItem | null {
  let best: MenuItem | null = null;
  let bestScore = 0.3; // minimum similarity floor
  for (const candidate of getMenuForRestaurant(altRestaurantId)) {
    const s = dishSimilarity(source, candidate);
    if (s > bestScore) {
      best = candidate;
      bestScore = s;
    }
  }
  return best;
}

export interface RadarResult {
  bottlenecked: boolean;
  closed: boolean;
  waitMinutes: number;
  alternatives: SmartAlternative[];
  topAlternative: SmartAlternative | null;
  migratedDishes: { from: MenuItem; to: MenuItem }[];
}

/**
 * Core radar: given a restaurant (+ optional cart to migrate),
 * find faster open alternatives with true dish-level equivalents.
 */
export function runRadar(
  target: RestaurantWithTelemetry,
  cart: CartItem[] = [],
  now = new Date()
): RadarResult {
  const closed = !target.isOpen;
  const wait = effectiveWaitMinutes(target);
  const bottlenecked = !closed && isRushHour(target);

  if (!closed && !bottlenecked) {
    return { bottlenecked: false, closed: false, waitMinutes: target.deliveryTime, alternatives: [], topAlternative: null, migratedDishes: [] };
  }

  const peakNow = isPeakTime(now);

  // Candidate pool: open restaurants sharing at least one cuisine tag or geo-proximity
  const candidates = restaurants.filter(
    (r) =>
      r.id !== target.id &&
      r.isOpen &&
      effectiveWaitMinutes(r) < Math.min(wait, 45) &&
      (r.cuisines.some((c) => target.cuisines.includes(c)) ||
        r.geoCell === target.geoCell ||
        r.distance <= target.distance + 1.5)
  );

  const alternatives: SmartAlternative[] = candidates.map((r) => {
    const altWait = effectiveWaitMinutes(r);
    const timeSaved = closed ? Math.min(45, target.deliveryTime - altWait) : wait - altWait;

    // match score blends cuisine overlap + rating + wait advantage + peak boost
    const cuisineOverlap =
      r.cuisines.filter((c) => target.cuisines.includes(c)).length / Math.max(target.cuisines.length, 1);
    const matchScore = Math.round(
      Math.min(
        99,
        cuisineOverlap * 55 +
          (r.rating / 5) * 20 +
          Math.min(15, timeSaved / 3) +
          (r.geoCell === target.geoCell ? 6 : 0) +
          (peakNow ? 3 : 0)
      )
    );

    const reason: SmartAlternative['reason'] = closed
      ? 'open_now'
      : r.rating > target.rating
        ? 'better_rating'
        : 'faster_delivery';

    return { restaurant: r, reason, timeSaved: Math.max(1, timeSaved), matchScore };
  });

  alternatives.sort((a, b) => b.matchScore - a.matchScore || b.timeSaved - a.timeSaved);
  const top = alternatives.slice(0, 3);

  // one-tap cart migration: map each cart dish to the best equivalent in the top alt
  const migratedDishes: { from: MenuItem; to: MenuItem }[] = [];
  if (cart.length > 0 && top.length > 0) {
    for (const ci of cart) {
      const match = findMatchingDish(ci.menuItem, top[0].restaurant.id);
      if (match) migratedDishes.push({ from: ci.menuItem, to: match });
    }
  }

  return {
    bottlenecked,
    closed,
    waitMinutes: closed ? target.deliveryTime : wait,
    alternatives: top,
    topAlternative: top[0] ?? null,
    migratedDishes,
  };
}

/** Realtime banner copy for listing pages during peak hours */
export function rushBannerCopy(r: RestaurantWithTelemetry): string | null {
  const wait = effectiveWaitMinutes(r);
  if (r.isOpen && wait > HIGH_RUSH_THRESHOLD_MIN) {
    return `High rush — ${wait} min wait right now. Sync+ can find you a faster kitchen.`;
  }
  return null;
}

/** KOT queue depth label for the partner-style "prep queue" UI */
export function kotLabel(kotVolume: number): { label: string; tone: 'calm' | 'busy' | 'rush' } {
  if (kotVolume <= 8) return { label: 'Kitchen Calm', tone: 'calm' };
  if (kotVolume <= 18) return { label: 'Kitchen Busy', tone: 'busy' };
  return { label: 'Kitchen Rush', tone: 'rush' };
}
