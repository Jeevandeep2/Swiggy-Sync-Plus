// ─── Sync+ Engine: Friends Meal Circle ("Multiplayer Cart") ─────────
// Simulates a low-latency shared-cart channel (WebSockets/Firebase in
// production): session lifecycle, live participant events, proportional
// tax split, and per-user UPI deep links.

import type { CartItem, GroupOrderSession, GroupOrderParticipant, CircleEvent } from '../types';
import { menuItems } from '../data/restaurants';

export const TAX_RATE = 0.05; // 5% GST
export const PACKAGING_PER_ITEM = 8; // ₹ per item

export interface CircleState {
  session: GroupOrderSession;
  events: CircleEvent[];
  locked: boolean;
  placed: boolean;
}

// demo friends who "join" over the session lifetime
const FRIEND_POOL = [
  { userId: 'user-2', name: 'Priya Sharma', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya' },
  { userId: 'user-3', name: 'Rahul Kumar', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul' },
  { userId: 'user-4', name: 'Rakshitha', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rakshitha' },
  { userId: 'user-5', name: 'Arjun Nair', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=arjun' },
  { userId: 'user-6', name: 'Sneha Reddy', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha' },
];

export const friendPool = FRIEND_POOL;

export function newShareCode(): string {
  return `SYNC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function createSession(hostId: string, hostName: string, restaurantId: string, hostItems: CartItem[], hostTotal: number): CircleState {
  const session: GroupOrderSession = {
    id: `grp-${Date.now()}`,
    hostId,
    restaurantId,
    participants: [
      { userId: hostId, name: hostName, items: hostItems, individualTotal: hostTotal, isHost: true },
    ],
    status: 'open',
    shareCode: newShareCode(),
    qrCode: '',
    expiresAt: new Date(Date.now() + 15 * 60_000),
    createdAt: new Date(),
  };
  return {
    session,
    events: [{ id: `ev-${Date.now()}`, type: 'participant_joined', participantName: hostName, at: Date.now() }],
    locked: false,
    placed: false,
  };
}

/**
 * Simulated realtime sync: a friend joins and adds 1-3 dishes from the
 * restaurant menu (mirrors what a Firebase listener would deliver).
 */
export function simulateJoin(state: CircleState): CircleState {
  const availableFriends = FRIEND_POOL.filter(
    (f) => !state.session.participants.some((p) => p.userId === f.userId)
  );
  if (availableFriends.length === 0) return state;

  const friend = availableFriends[Math.floor(Math.random() * availableFriends.length)];
  const menu = menuItems.filter((m) => m.restaurantId === state.session.restaurantId);
  if (menu.length === 0) return state;

  const events = [...state.events];
  const participants = [...state.session.participants];

  const picks = 1 + Math.floor(Math.random() * 3);
  let total = 0;
  const items: CartItem[] = [];
  for (let i = 0; i < picks; i++) {
    const dish = menu[Math.floor(Math.random() * menu.length)];
    const qty = 1 + Math.floor(Math.random() * 2);
    items.push({ menuItem: dish, quantity: qty });
    total += dish.price * qty;
    events.push({
      id: `ev-${Date.now()}-${i}`,
      type: 'item_added',
      participantName: friend.name,
      itemName: dish.name,
      amount: dish.price * qty,
      at: Date.now(),
    });
  }

  participants.push({
    userId: friend.userId,
    name: friend.name,
    avatarUrl: friend.avatarUrl,
    items,
    individualTotal: total,
    isHost: false,
  });

  events.push({
    id: `ev-join-${Date.now()}`,
    type: 'participant_joined',
    participantName: friend.name,
    at: Date.now(),
  });

  return {
    ...state,
    session: { ...state.session, participants },
    events,
  };
}

/**
 * Proportional bill split: each participant pays their item subtotal
 * + proportional share of taxes & packaging charges.
 */
export function computeSplit(participants: GroupOrderParticipant[]): {
  perUser: { userId: string; name: string; itemsTotal: number; tax: number; packaging: number; payable: number; upiLink: string }[];
  itemsSubtotal: number;
  totalTax: number;
  totalPackaging: number;
  grandTotal: number;
} {
  const itemsSubtotal = participants.reduce((s, p) => s + p.individualTotal, 0);
  const totalPackaging = participants.reduce(
    (s, p) => s + p.items.reduce((n, ci) => n + ci.quantity, 0) * PACKAGING_PER_ITEM,
    0
  );
  const totalTax = Math.round((itemsSubtotal + totalPackaging) * TAX_RATE);
  const grandTotal = itemsSubtotal + totalTax + totalPackaging;

  const perUser = participants.map((p) => {
    const itemQty = p.items.reduce((n, ci) => n + ci.quantity, 0);
    const packaging = itemQty * PACKAGING_PER_ITEM;
    const taxable = p.individualTotal + packaging;
    const share = grandTotal > 0 ? taxable / (itemsSubtotal + totalPackaging) : 0;
    const tax = Math.round(totalTax * share);
    const payable = Math.round(taxable + tax);
    const upiLink = `upi://pay?pn=${encodeURIComponent(p.name)}&cu=INR&am=${payable}&tn=${encodeURIComponent(`Sync+ Meal Circle ${p.name}`)}`;
    return { userId: p.userId, name: p.name, itemsTotal: p.individualTotal, tax, packaging, payable, upiLink };
  });

  return { perUser, itemsSubtotal, totalTax, totalPackaging, grandTotal };
}

/** Itemized receipt lines with per-user tags (prints on the real receipt) */
export function itemizedReceipt(participants: GroupOrderParticipant[]): {
  name: string; itemName: string; qty: number; amount: number;
}[] {
  const lines: { name: string; itemName: string; qty: number; amount: number }[] = [];
  for (const p of participants) {
    for (const ci of p.items) {
      lines.push({ name: p.name, itemName: ci.menuItem.name, qty: ci.quantity, amount: ci.menuItem.price * ci.quantity });
    }
  }
  return lines;
}

export function timeLeftLabel(expiresAt: Date): string {
  const diff = expiresAt.getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const m = Math.floor(diff / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}
