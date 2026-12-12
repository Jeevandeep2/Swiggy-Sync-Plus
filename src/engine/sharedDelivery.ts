// ─── Sync+ Engine: Smart Shared Delivery ("Neighborhood Carpool for Cravings") ───
// H3-style 300m geofenced cell bucketing + active-cart clustering.
// Batching constraints: thermal-bag limits and a detour cap so food
// temperature and ETA stay uncompromised.

export const POOL_RADIUS_M = 300; // geofence radius
export const MAX_BATCH = 6; // thermal-bag capacity
export const DETOUR_CAP_MIN = 7; // max detour minutes per batched rider trip
export const POOL_WINDOW_SEC = 300; // 5-minute join countdown

export interface PoolCell {
  id: string;
  name: string; // friendly neighborhood name
  lat: number;
  lng: number;
  activeOrders: number;
  baseDeliveryFee: number;
}

// Simulated live pool cells (would be a Redis/geo-queue in production)
export const livePools: PoolCell[] = [
  {
    id: 'pool-k5a', name: 'Prestige Shantiniketan', lat: 12.9352, lng: 77.6245,
    activeOrders: 2, baseDeliveryFee: 49,
  },
  {
    id: 'pool-k5b', name: 'Jyoti Nivas Tech Park', lat: 12.9371, lng: 77.6251,
    activeOrders: 3, baseDeliveryFee: 55,
  },
  {
    id: 'pool-k6b', name: 'Koramangala 6th Block Hostel Row', lat: 12.9367, lng: 77.6234,
    activeOrders: 4, baseDeliveryFee: 45,
  },
  {
    id: 'pool-k4c', name: 'Forum Mall Vicinity', lat: 12.9389, lng: 77.6289,
    activeOrders: 1, baseDeliveryFee: 49,
  },
  {
    id: 'pool-stm', name: 'St. Marks Road Office Belt', lat: 12.9349, lng: 77.6101,
    activeOrders: 5, baseDeliveryFee: 59,
  },
];

/** Find a live pool for the user's delivery cell (300m H3-style bucket) */
export function findActivePool(userCell: string): PoolCell | null {
  return livePools.find((p) => p.id === userCell) ?? livePools.find((p) => p.activeOrders >= 1) ?? null;
}

/** Savings math: delivery fee splits across batched orders, capped by detour */
export function poolSavings(pool: PoolCell): { perUser: number; splitCount: number; feeAfterSplit: number } {
  const eligible = Math.min(pool.activeOrders + 1, MAX_BATCH);
  const splitCount = Math.max(2, eligible);
  const feeAfterSplit = Math.ceil(pool.baseDeliveryFee / splitCount);
  return { perUser: pool.baseDeliveryFee - feeAfterSplit, splitCount, feeAfterSplit };
}

/**
 * Batch eligibility — strict constraints so batching never degrades the meal:
 *  - ≤ MAX_BATCH orders per rider (thermal-bag limit), counting the joining order
 *  - ≤ DETOUR_CAP_MIN extra minutes of detour
 */
export function canBatch(pool: PoolCell): { ok: boolean; reason?: string } {
  // +1 for the user's own order joining the batch
  if (pool.activeOrders + 1 > MAX_BATCH) {
    return { ok: false, reason: `Thermal-bag limit reached (${MAX_BATCH} orders max)` };
  }
  const { splitCount } = poolSavings(pool);
  // detour grows with every extra stop; cap keeps ETA uncompromised
  const projectedDetour = Math.ceil((splitCount - 1) * 1.75);
  if (projectedDetour > DETOUR_CAP_MIN) {
    return { ok: false, reason: `Detour would exceed ${DETOUR_CAP_MIN} min cap` };
  }
  return { ok: true };
}

/** Simulated live neighbor count with mild drift for the pulse animation */
export function neighborsNearby(pool: PoolCell): number {
  const jitter = Math.sin(Date.now() / 45000) * 0.6; // slow drift
  return Math.max(1, Math.round(pool.activeOrders + jitter));
}

/** Countdown formatter for the Pool Window progress ring */
export function formatWindow(endsAt: number): { label: string; fraction: number; expired: boolean } {
  const total = POOL_WINDOW_SEC * 1000;
  const remaining = endsAt - Date.now();
  if (remaining <= 0) return { label: '0:00', fraction: 0, expired: true };
  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  return { label: `${mins}:${secs.toString().padStart(2, '0')}`, fraction: remaining / total, expired: false };
}

export interface PoolNudge {
  pool: PoolCell;
  neighbors: number;
  savings: number;
  headline: string;
}

/** The checkout "Live Radar Nudge" — animated pulse card copy */
export function buildPoolNudge(userCell: string): PoolNudge | null {
  const pool = findActivePool(userCell);
  if (!pool) return null;
  const { canBatch: eligible } = { canBatch: canBatch(pool).ok };
  if (!eligible) return null;
  const neighbors = neighborsNearby(pool);
  if (neighbors < 1) return null;
  const { perUser } = poolSavings(pool);
  return {
    pool,
    neighbors,
    savings: perUser,
    headline: `${neighbors} ${neighbors === 1 ? 'neighbor is' : 'neighbors are'} ordering in ${pool.name} right now! Join their delivery window to split the fee (Save ₹${perUser}).`,
  };
}
