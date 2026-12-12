// ─── Sync+ Engine: Personalized Recommendation ──────────────────────
// Scores restaurants by user preferences (dietary, cuisines, spice),
// order history, and time-of-day context — powers "Top picks for you".

import type { RestaurantWithTelemetry, UserPreferences, PlacedOrder } from '../types';
import { restaurants } from '../data/restaurants';
import { effectiveWaitMinutes } from './availability';

export interface ScoredRestaurant {
  restaurant: RestaurantWithTelemetry;
  score: number;
  reason: string;
}

export function scoreRestaurants(
  prefs: UserPreferences | undefined,
  orders: PlacedOrder[],
  now = new Date()
): ScoredRestaurant[] {
  const hour = now.getHours();
  const isLunch = hour >= 11 && hour < 15;
  const isDinner = hour >= 18 && hour < 23;
  const isLateNight = hour >= 23 || hour < 2;

  // history: restaurants the user re-ordered from + cuisine affinity
  const orderCounts = new Map<string, number>();
  const cuisineCounts = new Map<string, number>();
  for (const o of orders) {
    orderCounts.set(o.restaurantId, (orderCounts.get(o.restaurantId) ?? 0) + 1);
    const r = restaurants.find((r) => r.id === o.restaurantId);
    r?.cuisines.forEach((c) => cuisineCounts.set(c, (cuisineCounts.get(c) ?? 0) + 1));
  }

  const wantVeg = prefs?.dietaryRestrictions?.includes('vegetarian') ?? false;
  const favCuisines = prefs?.cuisinePreferences ?? [];

  return restaurants
    .map((r) => {
      let score = r.rating * 12; // base quality signal (max ~60)
      const reasons: string[] = [];

      // dietary alignment
      if (wantVeg && r.tags.includes('pure-veg')) {
        score += 12;
        reasons.push('Pure veg like you prefer');
      }

      // preference cuisines
      const fav = r.cuisines.filter((c) => favCuisines.includes(c));
      if (fav.length > 0) {
        score += fav.length * 8;
        reasons.push(`Serves ${fav[0]}`);
      }

      // history affinity
      const prev = orderCounts.get(r.id) ?? 0;
      if (prev > 0) {
        score += Math.min(15, prev * 5);
        reasons.push('You ordered here before');
      }
      const histCuisine = r.cuisines.reduce((m, c) => Math.max(m, cuisineCounts.get(c) ?? 0), 0);
      if (histCuisine > 0 && prev === 0) {
        score += Math.min(8, histCuisine * 2);
        reasons.push('Matches your recent tastes');
      }

      // time-of-day fit
      if (isLunch && r.cuisines.some((c) => ['South Indian', 'North Indian', 'Thali', 'Biryani'].includes(c))) {
        score += 6;
        reasons.push('Great for lunch right now');
      }
      if (isDinner && r.cuisines.some((c) => ['Biryani', 'Chinese', 'Andhra', 'Continental'].includes(c))) {
        score += 6;
        reasons.push('Dinner favourite');
      }
      if (isLateNight && r.tags.includes('late-night')) {
        score += 10;
        reasons.push('Open late');
      }

      // availability penalty — bottlenecked kitchens rank lower
      const wait = effectiveWaitMinutes(r);
      if (!r.isOpen) score -= 40;
      else if (wait > 40) score -= 12;

      // fee & delivery-time nudges
      if (r.deliveryFee === 0) score += 3;
      score += Math.max(0, 30 - r.deliveryTime) / 5;

      return {
        restaurant: r,
        score: Math.round(score),
        reason: reasons[0] ?? (r.discount ? r.discount : 'Popular near you'),
      };
    })
    .sort((a, b) => b.score - a.score);
}

/** "Top picks for Jeevandeep" — top N with a human reason each */
export function topPicks(prefs: UserPreferences | undefined, orders: PlacedOrder[], n = 6): ScoredRestaurant[] {
  return scoreRestaurants(prefs, orders).slice(0, n);
}
