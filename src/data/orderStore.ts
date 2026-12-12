// ─── Sync+ Order Store (client-side persistence) ────────────────────
// Orders, schedules, memberships persist to localStorage. In production
// these calls become REST/GraphQL calls — the UI contract stays identical.

import type { PlacedOrder, RecurringSchedule } from '../types';

const ORDERS_KEY = 'syncplus.orders';
const SCHEDULES_KEY = 'syncplus.schedules';

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / private mode — degrade gracefully
  }
}

export function loadOrders(): PlacedOrder[] {
  return read<PlacedOrder>(ORDERS_KEY);
}

export function saveOrder(order: PlacedOrder): void {
  const all = loadOrders();
  all.unshift(order);
  write(ORDERS_KEY, all.slice(0, 50)); // cap history
}

export function updateOrderStatus(orderId: string, status: PlacedOrder['status']): void {
  const all = loadOrders();
  const idx = all.findIndex((o) => o.id === orderId);
  if (idx >= 0) {
    all[idx] = { ...all[idx], status };
    write(ORDERS_KEY, all);
  }
}

export function loadSchedules(): RecurringSchedule[] {
  return read<RecurringSchedule>(SCHEDULES_KEY);
}

export function saveSchedule(schedule: RecurringSchedule): void {
  const all = loadSchedules();
  all.unshift(schedule);
  write(SCHEDULES_KEY, all.slice(0, 20));
}

export function removeSchedule(id: string): void {
  write(
    SCHEDULES_KEY,
    loadSchedules().filter((s) => s.id !== id)
  );
}

export function toggleSchedule(id: string): void {
  const all = loadSchedules();
  const idx = all.findIndex((s) => s.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], active: !all[idx].active };
    write(SCHEDULES_KEY, all);
  }
}
