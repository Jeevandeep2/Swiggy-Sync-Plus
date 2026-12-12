// ─── Sync+ Schedule & Save helpers ──────────────────────────────────
// Slot timeline with peak/off-peak classification and savings copy.

export interface TimelineSlot {
  start: string; // HH:mm
  end: string;
  label: string; // "8:00 PM - 8:30 PM"
  discountPercent: number;
  peak: 'peak' | 'off-peak' | 'shoulder';
}

const to12h = (hhmm: string): string => {
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}:${m.toString().padStart(2, '0')} ${period}`;
};

/** Canonical slot table — mirrors the visual timeline in the checkout modal */
export function getTimeSlotTimeline(): TimelineSlot[] {
  const slots: TimelineSlot[] = [];
  for (let hour = 11; hour <= 22; hour++) {
    for (const minute of [0, 30]) {
      const start = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const endH = minute === 30 ? hour + 1 : hour;
      const endM = minute === 30 ? 0 : 30;
      const end = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

      const t = hour + minute / 60;
      let discountPercent = 0;
      let peak: TimelineSlot['peak'] = 'shoulder';
      if (t >= 12 && t < 14) {
        peak = 'peak'; discountPercent = 0; // lunch rush: no discount needed
      } else if (t >= 14 && t < 17) {
        peak = 'off-peak'; discountPercent = 15; // post-lunch lull: max discount
      } else if (t >= 19 && t < 21) {
        peak = 'peak'; discountPercent = 0; // dinner rush
      } else if (t >= 21) {
        peak = 'off-peak'; discountPercent = 10; // late dinner
      } else if (t >= 17) {
        peak = 'shoulder'; discountPercent = 5;
      } else {
        peak = 'shoulder'; discountPercent = 5; // pre-lunch
      }

      slots.push({ start, end, label: `${to12h(start)} - ${to12h(end)}`, discountPercent, peak });
    }
  }
  return slots;
}

/** "Order by 5:00 PM for 8:00 PM dinner → Save ₹65" style copy */
export function scheduleSavings(subtotal: number, slot: TimelineSlot): string {
  if (slot.discountPercent === 0) {
    return `Peak-hour slot — food fastest at ${slot.label.split(' - ')[0]}. Pick an off-peak (green) slot to save up to 15%.`;
  }
  const save = scheduleSavingsAmount(subtotal, slot);
  return `Order now for ${slot.label.split(' - ')[0]} → Save ₹${save} (${slot.discountPercent}% off). Kitchens prep ahead in lull periods, riders are pre-assigned 30 min before your window.`;
}

/** Numeric savings for a slot (used in badges) */
export function scheduleSavingsAmount(subtotal: number, slot: TimelineSlot): number {
  return Math.round((subtotal * slot.discountPercent) / 100);
}

export function formatSlotLabel(start: string, end: string): string {
  return `${to12h(start)} - ${to12h(end)}`;
}

/** Day chips for recurring schedules (Mon–Fri etc.) */
export const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const DAY_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function daysLabel(days: number[]): string {
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) return 'Mon–Fri';
  if (days.length === 2 && [0, 6].every((d) => days.includes(d))) return 'Weekends';
  return days.map((d) => DAY_FULL[d]).join(', ');
}
