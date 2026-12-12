import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star, Truck, Check, ChevronLeft, ChevronRight, X, CalendarClock,
  Plus, Trash2, Power, ChefHat, Clock, TrendingDown, Calendar
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn, formatCurrency, formatDate } from '../utils/cn';
import { useCart } from '../context/CartContext';
import { restaurants } from '../data/restaurants';
import { loadSchedules, saveSchedule, removeSchedule, toggleSchedule } from '../data/orderStore';
import { getTimeSlotTimeline, scheduleSavings, daysLabel, DAY_LABELS, type TimelineSlot } from '../utils/schedule';
import type { RecurringSchedule } from '../types';

export function SchedulePage() {
  const navigate = useNavigate();
  const { state: cartState, getSubtotal, setSchedule } = useCart();

  const [schedules, setSchedules] = useState<RecurringSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimelineSlot | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<(typeof restaurants)[0] | null>(null);
  const [showRestaurantPicker, setShowRestaurantPicker] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [recurringDays, setRecurringDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [recurringSlot, setRecurringSlot] = useState<TimelineSlot | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const slotTimeline = useMemo(() => getTimeSlotTimeline(), []);
  const cartSubtotal = getSubtotal();

  useEffect(() => {
    setSchedules(loadSchedules());
  }, []);

  // week calendar
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d;
  });

  const weekDates = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [weekStart]);

  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d;
  }, []);

  const isDateSelectable = (date: Date) => {
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const maxStart = new Date(maxDate); maxStart.setHours(0, 0, 0, 0);
    const dateStart = new Date(date); dateStart.setHours(0, 0, 0, 0);
    return dateStart >= todayStart && dateStart <= maxStart;
  };

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getDate() === d2.getDate() && d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();

  const savingsPreview = selectedSlot && selectedRestaurant
    ? Math.round((cartSubtotal || 300) * selectedSlot.discountPercent / 100)
    : 0;

  // peak-load relief data (partner-side view)
  const busyKitchens = restaurants
    .filter((r) => r.kitchen.kotVolume > 10)
    .sort((a, b) => b.kitchen.kotVolume - a.kitchen.kotVolume)
    .slice(0, 4);

  const filteredPickerRestaurants = restaurants.filter(
    (r) => !pickerQuery || r.name.toLowerCase().includes(pickerQuery.toLowerCase())
  );

  const confirmSchedule = () => {
    if (!selectedSlot || !selectedRestaurant) return;
    setSchedule(selectedDate, { start: selectedSlot.start, end: selectedSlot.end, discountPercent: selectedSlot.discountPercent });
    setConfirmed(true);
    setTimeout(() => navigate('/cart'), 1100);
  };

  const saveRecurring = () => {
    if (!recurringSlot || !selectedRestaurant || recurringDays.length === 0) return;
    const plan: RecurringSchedule = {
      id: `sch-${Date.now()}`,
      restaurantId: selectedRestaurant.id,
      restaurantName: selectedRestaurant.name,
      days: [...recurringDays].sort(),
      slot: { start: recurringSlot.start, end: recurringSlot.end, discountPercent: recurringSlot.discountPercent, label: recurringSlot.label, peak: recurringSlot.peak },
      items: cartState.items,
      active: true,
      createdAt: new Date(),
    };
    saveSchedule(plan);
    setSchedules(loadSchedules());
    setShowRecurringModal(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24 lg:pb-12">
      <div className="container-page py-4">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-black text-slate-900">Schedule & Save</h1>
          <span className="bg-purple-100 text-purple-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">Sync+ Exclusive</span>
        </div>
        <p className="text-sm text-slate-500 mb-6">The Time-Traveler's Discount — pre-book meals, kitchens prep in lull periods, you save up to 15%.</p>

        {/* ── One-time schedule ── */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            {/* banner */}
            <Card className="p-4 bg-gradient-to-r from-purple-600 to-indigo-600 border-0 text-white overflow-hidden relative">
              <div className="flex items-start gap-3 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black">Plan Ahead & Save 15%</h3>
                  <p className="text-purple-100 text-xs mt-1">
                    Order by 5 PM for an 8 PM dinner → save ₹65. Off-peak slots (2–5 PM, after 9 PM) carry the biggest discounts.
                  </p>
                </div>
              </div>
              <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
            </Card>

            {/* Week calendar */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <button onClick={() => setWeekStart((p) => { const n = new Date(p); n.setDate(n.getDate() - 7); return n; })} className="p-2 rounded-lg hover:bg-slate-100" aria-label="Previous week">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  {weekDates[0].toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </h3>
                <button onClick={() => setWeekStart((p) => { const n = new Date(p); n.setDate(n.getDate() + 7); return n; })} className="p-2 rounded-lg hover:bg-slate-100" aria-label="Next week">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDates.map((date) => {
                  const isSelected = isSameDay(date, selectedDate);
                  const isToday = isSameDay(date, new Date());
                  const selectable = isDateSelectable(date);
                  return (
                    <button
                      key={date.toISOString()}
                      onClick={() => selectable && setSelectedDate(date)}
                      disabled={!selectable}
                      className={cn(
                        'flex flex-col items-center gap-0.5 py-2.5 rounded-xl transition-all',
                        isSelected ? 'bg-orange-500 text-white shadow-md' : isToday ? 'bg-orange-50 text-orange-600 ring-1 ring-orange-300' : selectable ? 'hover:bg-slate-100 text-slate-800' : 'text-slate-300 cursor-not-allowed'
                      )}
                      aria-pressed={isSelected}
                    >
                      <span className="text-[10px] font-bold">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                      <span className={cn('font-black', isSelected ? 'text-xl' : 'text-lg')}>{date.getDate()}</span>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Slot timeline with peak shading */}
            <Card className="p-4">
              <h3 className="font-extrabold text-slate-900 text-sm mb-2">
                Time slots for {formatDate(selectedDate, { weekday: 'long', month: 'short', day: 'numeric' })}
              </h3>
              <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 px-1">
                <span>11 AM</span><span>2 PM</span><span>5 PM</span><span>8 PM</span><span>11 PM</span>
              </div>
              <div className="relative h-2 rounded-full bg-slate-100 overflow-hidden mb-1">
                <div className="absolute left-[8%] w-[17%] h-full bg-orange-200" />
                <div className="absolute left-[62%] w-[17%] h-full bg-orange-200" />
              </div>
              <div className="flex text-[9px] font-bold text-orange-400 mb-3 px-1">
                <span className="ml-[10%]">peak</span>
                <span className="ml-auto mr-[23%]">peak</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slotTimeline.map((slot) => {
                  const selected = selectedSlot?.start === slot.start;
                  return (
                    <button
                      key={slot.start}
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        'p-2 rounded-xl border text-center transition-all',
                        selected
                          ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200'
                          : slot.peak === 'off-peak'
                            ? 'border-emerald-200 bg-emerald-50/60 hover:border-emerald-400'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                      )}
                    >
                      <div className="text-[11px] font-extrabold text-slate-800">{slot.label}</div>
                      <div className={cn('text-[10px] font-black mt-0.5', slot.discountPercent > 0 ? 'text-emerald-600' : 'text-slate-300')}>
                        {slot.discountPercent > 0 ? `-${slot.discountPercent}%` : 'peak'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedSlot && (
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700 font-medium">
                  {scheduleSavings(cartSubtotal || 300, selectedSlot)}
                </div>
              )}
            </Card>

            {/* Restaurant picker */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-slate-900 text-sm">Restaurant</h3>
                <Button variant="ghost" size="sm" className="font-bold text-orange-600" onClick={() => setShowRestaurantPicker(true)}>
                  {selectedRestaurant ? 'Change' : 'Select'}
                </Button>
              </div>
              {selectedRestaurant ? (
                <div className="flex gap-3 p-3 bg-slate-50 rounded-xl">
                  <img src={selectedRestaurant.imageUrl} alt={selectedRestaurant.name} className="w-16 h-16 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 text-sm">{selectedRestaurant.name}</h4>
                    <p className="text-xs text-slate-500">{selectedRestaurant.cuisines.slice(0, 2).join(', ')}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 font-bold">
                      <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{selectedRestaurant.rating}</span>
                      <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" />{selectedRestaurant.deliveryTime} min</span>
                    </div>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowRestaurantPicker(true)} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-xl text-sm font-bold text-slate-400 hover:border-orange-300 hover:text-orange-500 transition-colors">
                  + Browse restaurants to schedule
                </button>
              )}
            </Card>
          </div>

          {/* Summary sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <Card className="p-4">
                <h3 className="font-black text-slate-900 text-sm mb-3">Schedule summary</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date</span>
                    <span className="font-bold text-slate-900">{formatDate(selectedDate, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Slot</span>
                    <span className="font-bold text-slate-900">{selectedSlot?.label ?? 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Restaurant</span>
                    <span className="font-bold text-slate-900 truncate max-w-[150px]">{selectedRestaurant?.name ?? 'Not selected'}</span>
                  </div>
                  {cartSubtotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Cart</span>
                      <span className="font-bold text-slate-900">{formatCurrency(cartSubtotal)} ({cartState.items.length} items)</span>
                    </div>
                  )}
                  <div className="divider" />
                  <div className="flex justify-between text-emerald-600 font-black">
                    <span>You save</span>
                    <span>{savingsPreview > 0 ? formatCurrency(savingsPreview) : '—'}</span>
                  </div>
                </div>
                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  className="mt-4 bg-orange-500 hover:bg-orange-600 font-black gap-2"
                  disabled={!selectedSlot || !selectedRestaurant || confirmed}
                  onClick={confirmSchedule}
                >
                  {confirmed ? <><Check className="w-4 h-4" /> Scheduled!</> : <><CalendarClock className="w-4 h-4" /> Confirm & add to cart</>}
                </Button>
                <p className="text-[11px] text-slate-400 text-center mt-2">Riders are pre-assigned 30 min before your slot window.</p>
              </Card>

              {/* Recurring CTA */}
              <Card className="p-4 border-purple-200 bg-purple-50/60">
                <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-600" /> Recurring lunch plan
                </h4>
                <p className="text-xs text-slate-500 mt-1">e.g. Mon–Fri at 1:00 PM — set once, edit daily before cutoff.</p>
                <Button variant="secondary" size="sm" className="mt-3 font-bold" onClick={() => setShowRecurringModal(true)}>
                  <Plus className="w-3.5 h-3.5" /> Create recurring plan
                </Button>
              </Card>
            </div>
          </div>
        </div>

        {/* ── My recurring plans ── */}
        {schedules.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-black text-slate-900 mb-3">My recurring plans</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {schedules.map((s) => (
                <Card key={s.id} className={cn('p-4', !s.active && 'opacity-60')}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{s.restaurantName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{daysLabel(s.days)} · {s.slot.label}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {s.items.length > 0 ? `${s.items.length} dishes from your cart` : 'Pick dishes from the restaurant menu'} · {s.slot.discountPercent}% off
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => { toggleSchedule(s.id); setSchedules(loadSchedules()); }}
                        className={cn('p-2 rounded-lg transition-colors', s.active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-300 hover:bg-slate-50')}
                        aria-label={s.active ? 'Pause plan' : 'Resume plan'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { removeSchedule(s.id); setSchedules(loadSchedules()); }}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50"
                        aria-label="Delete plan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-full', s.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400')}>
                      {s.active ? 'ACTIVE' : 'PAUSED'}
                    </span>
                    <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{s.slot.discountPercent}% SAVED</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* ── Partner-side: Upcoming Prep Queue (kitchen load relief) ── */}
        <section className="mt-10">
          <Card className="p-4 bg-slate-900 border-0 text-white overflow-hidden">
            <div className="flex items-center gap-2 mb-1">
              <ChefHat className="w-5 h-5 text-amber-400" />
              <h2 className="font-black">Partner view — Upcoming Prep Queue</h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Scheduled orders route into a separate prep queue so kitchens cook during lull periods instead of peak rush.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {busyKitchens.map((r, i) => (
                <div key={r.id} className="bg-white/10 rounded-xl p-3 border border-white/10">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-xs truncate">{r.name}</p>
                    <span className={cn(
                      'text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0',
                      r.kitchen.kotVolume > 25 ? 'bg-red-500' : r.kitchen.kotVolume > 15 ? 'bg-amber-500 text-slate-900' : 'bg-emerald-500'
                    )}>
                      {r.kitchen.kotVolume} KOT
                    </span>
                  </div>
                  <div className="mt-2 flex items-end gap-1 h-8">
                    {[4, 7, 5, 9, 6, 8, 5].map((h, j) => (
                      <div
                        key={j}
                        className={cn('flex-1 rounded-sm', i % 2 === 0 ? 'bg-amber-400/70' : 'bg-purple-400/70')}
                        style={{ height: `${(h / 9) * 100}%`, opacity: 0.4 + j * 0.09 }}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3 text-emerald-400" /> scheduled orders absorb {3 + i * 2} KOT
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> prep-ahead window: 30 min</span>
              <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> fleet pre-assigned before slot opens</span>
            </div>
          </Card>
        </section>
      </div>

      {/* ── Restaurant picker modal ── */}
      {showRestaurantPicker && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowRestaurantPicker(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 max-h-[80vh] overflow-hidden animate-scale-in z-modal flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">Select Restaurant</h2>
              <button onClick={() => setShowRestaurantPicker(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-3 border-b border-slate-100">
              <input
                type="text"
                placeholder="Search restaurants…"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                className="input"
                autoFocus
              />
            </div>
            <div className="p-4 overflow-y-auto">
              <div className="grid gap-3">
                {filteredPickerRestaurants.map((restaurant) => (
                  <button
                    key={restaurant.id}
                    onClick={() => { setSelectedRestaurant(restaurant); setShowRestaurantPicker(false); }}
                    className="flex gap-3 p-3 rounded-xl border border-slate-100 hover:border-orange-300 hover:bg-orange-50/40 text-left transition-colors"
                  >
                    <img src={restaurant.imageUrl} alt={restaurant.name} className="w-14 h-14 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{restaurant.name}</h4>
                      <p className="text-xs text-slate-500 truncate">{restaurant.cuisines.join(', ')}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400 font-bold">
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{restaurant.rating}</span>
                        <span className="flex items-center gap-1"><Truck className="w-3 h-3" />{restaurant.deliveryTime} min</span>
                        <span>{restaurant.deliveryFee === 0 ? 'Free delivery' : formatCurrency(restaurant.deliveryFee)}</span>
                      </div>
                    </div>
                    {selectedRestaurant?.id === restaurant.id && <Check className="w-5 h-5 text-orange-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Recurring plan modal ── */}
      {showRecurringModal && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowRecurringModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 animate-scale-in z-modal max-h-[85vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl">
              <h2 className="font-black text-slate-900">Recurring plan</h2>
              <button onClick={() => setShowRecurringModal(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-5">
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Repeat on</label>
                <div className="flex gap-2 mt-2">
                  {DAY_LABELS.map((d, i) => {
                    const selected = recurringDays.includes(i);
                    return (
                      <button
                        key={i}
                        onClick={() => setRecurringDays((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))}
                        className={cn(
                          'w-9 h-9 rounded-full text-xs font-black transition-all',
                          selected ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        )}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">{daysLabel(recurringDays)}</p>
              </div>

              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Time slot</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {slotTimeline.filter((s) => s.discountPercent > 0).slice(0, 9).map((slot) => (
                    <button
                      key={slot.start}
                      onClick={() => setRecurringSlot(slot)}
                      className={cn(
                        'p-2 rounded-xl border text-center transition-all',
                        recurringSlot?.start === slot.start ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-300' : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      <div className="text-[10px] font-extrabold text-slate-800">{slot.label.split(' - ')[0]}</div>
                      <div className="text-[9px] font-black text-emerald-600">-{slot.discountPercent}%</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                variant="primary"
                fullWidth
                className="bg-orange-500 hover:bg-orange-600 font-black"
                disabled={!recurringSlot || recurringDays.length === 0}
                onClick={saveRecurring}
              >
                Save recurring plan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
