import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X, Plus, Minus, Trash2, Truck, Shield, ArrowLeft, Clock, Tag, Users,
  Radio, ArrowRightLeft, Check, CalendarClock, Radar, Timer, Wallet, Split
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn, formatCurrency } from '../utils/cn';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getTimeSlotTimeline, scheduleSavings, scheduleSavingsAmount, type TimelineSlot } from '../utils/schedule';
import { buildPoolNudge, formatWindow, POOL_WINDOW_SEC, MAX_BATCH, DETOUR_CAP_MIN } from '../engine/sharedDelivery';
import { runRadar, effectiveWaitMinutes } from '../engine/availability';
import { getRestaurant } from '../data/restaurants';
import { saveOrder } from '../data/orderStore';
import { TAX_RATE, PACKAGING_PER_ITEM } from '../engine/mealCircle';
import type { PlacedOrder } from '../types';

export function CartPage() {
  const { state: cartState, getSubtotal, getItemCount, removeItem, updateQuantity, clearCart, setSchedule } = useCart();
  const { state: authState, getDefaultAddress } = useAuth();
  const navigate = useNavigate();

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimelineSlot | null>(null);
  const [poolJoined, setPoolJoined] = useState(false);
  const [poolEndsAt, setPoolEndsAt] = useState<number | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [migrationPreview, setMigrationPreview] = useState<{ from: string; to: string }[] | null>(null);

  const subtotal = getSubtotal();
  const itemCount = getItemCount();
  const address = getDefaultAddress();
  const userCell = 'pool-k5a'; // Prestige Shantiniketan — matches default address geocell

  const restaurant = cartState.restaurantId ? getRestaurant(cartState.restaurantId) : undefined;

  // ── Pricing ──
  const packaging = itemCount * PACKAGING_PER_ITEM;
  const baseDeliveryFee = restaurant?.deliveryFee ?? 29;

  // Smart Shared Delivery: fee splits when pool joined
  const activePool = useMemo(() => buildPoolNudge(userCell), [userCell]);
  const deliveryFee = poolJoined && activePool ? activePool.pool.baseDeliveryFee / (activePool.neighbors + 1) : baseDeliveryFee;
  const poolSavings = poolJoined && activePool ? baseDeliveryFee - deliveryFee : 0;

  // Schedule & Save discount
  const scheduleDiscountPercent = cartState.timeSlot?.discountPercent ?? 0;
  const scheduleDiscount = Math.round((subtotal * scheduleDiscountPercent) / 100);
  const poolFeeDiscount = Math.round(scheduleDiscount > 0 ? (deliveryFee * scheduleDiscountPercent) / 100 : 0);
  const discount = scheduleDiscount + poolFeeDiscount;

  const taxes = Math.round((subtotal + packaging) * TAX_RATE);
  const total = Math.max(0, subtotal + packaging + deliveryFee + taxes - discount);

  // ── Beat-the-Rush Radar on the cart's restaurant ──
  const radar = useMemo(
    () => (restaurant ? runRadar(restaurant, cartState.items) : null),
    [restaurant, cartState.items]
  );
  const restaurantWait = restaurant ? effectiveWaitMinutes(restaurant) : 0;

  // ── Pool window countdown ──
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (poolJoined && !poolEndsAt) setPoolEndsAt(Date.now() + POOL_WINDOW_SEC * 1000);
  }, [poolJoined, poolEndsAt]);

  const windowInfo = poolEndsAt ? formatWindow(poolEndsAt) : null;

  const slotTimeline = useMemo(() => getTimeSlotTimeline(), []);

  const scheduleCopy = selectedSlot
    ? scheduleSavings(subtotal, selectedSlot)
    : null;

  const handleMigrate = () => {
    if (!radar?.topAlternative || !restaurant) return;
    // preview the swap, then move cart to the faster restaurant
    setMigrationPreview(radar.migratedDishes.map((m) => ({ from: m.from.name, to: m.to.name })));
    setTimeout(() => {
      navigate(`/restaurant/${radar.topAlternative!.restaurant.id}`);
    }, 900);
  };

  const handlePlaceOrder = () => {
    if (itemCount === 0 || !cartState.restaurantId) return;
    const orderRestaurantId: string = cartState.restaurantId;
    setPlacing(true);
    setTimeout(() => {
      const order: PlacedOrder = {
        id: `ORD-${Date.now().toString(36).toUpperCase()}`,
        userId: authState.user?.id ?? 'guest',
        restaurantId: orderRestaurantId,
        restaurantName: restaurant?.name,
        items: cartState.items,
        status: 'confirmed',
        totalAmount: Math.round(total),
        deliveryFee: Math.round(deliveryFee),
        discount,
        scheduledFor: cartState.scheduledFor,
        scheduleLabel: cartState.timeSlot
          ? `${selectedDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}, ${cartState.timeSlot.start}-${cartState.timeSlot.end}`
          : undefined,
        deliveryAddress: address
          ? { lat: address.coordinates.lat, lng: address.coordinates.lng, address: address.address, landmark: address.landmark }
          : { lat: 12.9352, lng: 77.6245, address: 'Koramangala, Bangalore' },
        createdAt: new Date(),
        estimatedDelivery: new Date(Date.now() + (cartState.scheduledFor ? 0 : 25 + Math.random() * 15) * 60000),
        orderType: cartState.scheduledFor ? 'scheduled' : poolJoined ? 'pooled' : 'instant',
        poolCode: poolJoined && activePool ? activePool.pool.id.toUpperCase().replace('POOL-', 'POOL/') : undefined,
      };
      saveOrder(order);
      setPlacing(false);
      setPlaced(true);
      setTimeout(() => {
        clearCart();
        navigate(`/tracking/${order.id}`);
      }, 1200);
    }, 1100);
  };

  if (itemCount === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <Truck className="w-16 h-16 mx-auto text-slate-300 mb-4" aria-hidden="true" />
          <h2 className="heading-3 mb-2">Your cart is empty</h2>
          <p className="text-slate-500 mb-6">Looks like you haven't added anything yet</p>
          <Link to="/">
            <Button variant="primary" size="lg" className="gap-2 bg-orange-500 hover:bg-orange-600 font-extrabold">
              <ArrowLeft className="w-4 h-4" />
              Start Ordering
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="container-page py-4 pb-28 lg:pb-12">
        {/* Order placed confirmation */}
        {placed && (
          <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-sm mx-4 text-center animate-scale-in shadow-2xl">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1">Order placed!</h3>
              <p className="text-sm text-slate-500">Taking you to live tracking…</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: items + feature cards */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">Your Order ({itemCount} items)</h2>
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-slate-500 font-bold">
                <Trash2 className="w-4 h-4" /> Clear
              </Button>
            </div>

            {/* Items */}
            <Card className="overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                {restaurant && <img src={restaurant.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />}
                <span className="font-extrabold text-slate-800 text-sm">{restaurant?.name ?? 'Instamart Store'}</span>
                {restaurant && (
                  <span className="ml-auto text-xs font-bold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {restaurantWait <= 40 ? `${restaurantWait} min` : <span className="text-amber-600">{restaurantWait} min (rush)</span>}
                  </span>
                )}
              </div>
              {cartState.items.map((cartItem, index) => (
                <div key={index} className="flex gap-4 p-4 border-b border-slate-100 last:border-0">
                  <img src={cartItem.menuItem.imageUrl} alt={cartItem.menuItem.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 text-sm truncate">{cartItem.menuItem.name}</h3>
                        {cartItem.menuItem.isVeg ? (
                          <span className="inline-block w-3.5 h-3.5 border-[1.5px] border-green-600 rounded-[3px] relative mt-1">
                            <span className="absolute inset-[2px] bg-green-600 rounded-full" />
                          </span>
                        ) : (
                          <span className="inline-block w-3.5 h-3.5 border-[1.5px] border-red-600 rounded-[3px] relative mt-1 ml-0.5">
                            <span className="absolute inset-[2px] bg-red-600 rounded-[2px]" />
                          </span>
                        )}
                      </div>
                      <button onClick={() => removeItem(index)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" aria-label="Remove item">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                        <button onClick={() => updateQuantity(index, cartItem.quantity - 1)} className="p-1.5 hover:bg-slate-50 text-slate-600" aria-label="Decrease quantity">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-extrabold text-slate-900 w-8 text-center">{cartItem.quantity}</span>
                        <button onClick={() => updateQuantity(index, cartItem.quantity + 1)} className="p-1.5 hover:bg-slate-50 text-slate-600" aria-label="Increase quantity">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-slate-900 ml-auto">{formatCurrency(cartItem.menuItem.price * cartItem.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </Card>

            {/* ── Schedule & Save ── */}
            <Card className={cn('p-4 border', cartState.timeSlot ? 'border-emerald-300 bg-emerald-50/60' : 'border-orange-200 bg-orange-50/60')}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                  <CalendarClock className="w-5 h-5 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-extrabold text-slate-900 text-sm">Schedule & Save</h3>
                    {scheduleDiscountPercent > 0 && (
                      <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                        {scheduleDiscountPercent}% OFF applied · saved {formatCurrency(scheduleDiscount)}
                      </span>
                    )}
                  </div>
                  {cartState.timeSlot ? (
                    <p className="text-xs text-slate-600 mt-1">
                      Arriving <strong>{cartState.scheduledFor?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</strong> between{' '}
                      <strong>{cartState.timeSlot.start}–{cartState.timeSlot.end}</strong>. Kitchens prep during lull periods — that's why it's cheaper.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600 mt-1">
                      Pre-book for later — off-peak slots earn up to 15% off and help kitchens plan prep.
                    </p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <Button variant="secondary" size="sm" className="font-bold" onClick={() => setShowScheduleModal(true)}>
                      <Clock className="w-3.5 h-3.5" /> {cartState.timeSlot ? 'Change slot' : 'Pick a slot'}
                    </Button>
                    {cartState.timeSlot && (
                      <Button variant="ghost" size="sm" className="font-bold text-slate-500" onClick={() => setSchedule(null, null)}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* ── Smart Shared Delivery (Live Radar Nudge) ── */}
            <Card className={cn('p-4 border relative overflow-hidden', poolJoined ? 'border-emerald-300 bg-emerald-50/60' : 'border-sky-200 bg-sky-50/60')}>
              {poolJoined ? (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                    <Radio className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-extrabold text-slate-900 text-sm">Pool joined — delivery fee split {formatCurrency(poolSavings)}!</h3>
                      {windowInfo && !windowInfo.expired && (
                        <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                          <Timer className="w-3.5 h-3.5" /> window {windowInfo.label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {activePool?.pool.name} · {(activePool?.neighbors ?? 1) + 1} orders batching on one rider (max {MAX_BATCH}, ≤{DETOUR_CAP_MIN} min detour cap — ETA protected).
                    </p>
                    <Button variant="ghost" size="sm" className="mt-2 font-bold text-slate-500" onClick={() => { setPoolJoined(false); setPoolEndsAt(null); }}>
                      Leave pool
                    </Button>
                  </div>
                  {/* countdown ring */}
                  {windowInfo && !windowInfo.expired && (
                    <svg className="w-14 h-14 -rotate-90 flex-shrink-0" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                      <circle
                        cx="18" cy="18" r="15.9" fill="none" stroke="#059669" strokeWidth="3"
                        strokeDasharray={`${windowInfo.fraction * 100} 100`}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                  )}
                </div>
              ) : activePool ? (
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <span className="absolute inset-0 rounded-full bg-sky-400/40 animate-ping" />
                    <div className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center relative">
                      <Radar className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-extrabold text-slate-900 text-sm">Live Radar Nudge</h3>
                    <p className="text-xs text-slate-600 mt-1">{activePool.headline}</p>
                    <Button variant="primary" size="sm" className="mt-3 bg-sky-600 hover:bg-sky-700 font-extrabold" onClick={() => setPoolJoined(true)}>
                      <Users className="w-3.5 h-3.5" /> Join pool · save {formatCurrency(activePool.savings)}
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No nearby pools right now — check back at peak hours.</p>
              )}
            </Card>

            {/* ── Beat-the-Rush Radar (Smart Availability) ── */}
            {radar && (radar.bottlenecked || radar.closed) && radar.topAlternative && (
              <Card className="p-4 border-amber-300 bg-amber-50/70">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                    <ArrowRightLeft className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      {radar.closed ? 'Restaurant closed' : 'High rush detected'} — Beat-the-Rush Radar
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {restaurant?.name} is {radar.closed ? 'closed' : `at ${radar.waitMinutes} min wait`}.{' '}
                      Get similar dishes from <strong>{radar.topAlternative.restaurant.name}</strong> in ~{radar.topAlternative.restaurant.deliveryTime} min
                      (save {radar.topAlternative.timeSaved} min).
                    </p>
                    {migrationPreview && (
                      <div className="mt-2 text-[11px] text-slate-600 bg-white/70 rounded-lg p-2 border border-amber-200">
                        <strong>Migrating cart:</strong>{' '}
                        {migrationPreview.map((m, i) => (
                          <span key={i}>{m.from} → <span className="text-emerald-700 font-bold">{m.to}</span>{i < migrationPreview.length - 1 ? ' · ' : ''}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button variant="primary" size="sm" className="bg-amber-600 hover:bg-amber-700 font-extrabold" onClick={handleMigrate} disabled={!!migrationPreview}>
                        <ArrowRightLeft className="w-3.5 h-3.5" /> One-tap cart migration
                      </Button>
                      <Link to={`/restaurant/${radar.topAlternative.restaurant.id}`}>
                        <Button variant="secondary" size="sm" className="font-bold">View menu</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* ── Meal Circle shortcut ── */}
            <Link to="/group-order" className="block">
              <Card className="p-4 border-indigo-200 bg-indigo-50/60 hover:border-indigo-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-extrabold text-slate-900 text-sm">Ordering with friends?</h3>
                    <p className="text-xs text-slate-600 mt-0.5">Start a Meal Circle — share a link, everyone adds their own, bills split automatically.</p>
                  </div>
                  <span className="text-indigo-600 font-black text-xs flex items-center gap-1">Start <Split className="w-3.5 h-3.5" /></span>
                </div>
              </Card>
            </Link>
          </div>

          {/* Right: bill */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <Card className="p-0 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                  <h2 className="font-black text-slate-900">Bill Details</h2>
                </div>
                <div className="p-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Item total</span>
                    <span className="font-bold text-slate-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">
                      Delivery fee{poolJoined && activePool ? ` · split ${activePool.neighbors + 1} ways` : ''}
                    </span>
                    <span className="font-bold text-slate-900">
                      {deliveryFee === 0 ? <span className="text-emerald-600">FREE</span> : formatCurrency(Math.round(deliveryFee))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Packaging ({itemCount} × {formatCurrency(PACKAGING_PER_ITEM)})</span>
                    <span className="font-bold text-slate-900">{formatCurrency(packaging)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">GST & charges</span>
                    <span className="font-bold text-slate-900">{formatCurrency(taxes)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span className="font-medium">
                        Sync+ savings {scheduleDiscountPercent > 0 && <span className="text-[10px] bg-emerald-100 px-1.5 rounded font-extrabold">{scheduleDiscountPercent}%</span>}
                      </span>
                      <span className="font-bold">-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="divider my-1" />
                  <div className="flex justify-between text-base font-black text-slate-900">
                    <span>To pay</span>
                    <span>{formatCurrency(Math.round(total))}</span>
                  </div>
                  {(scheduleDiscount > 0 || poolSavings > 0) && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 mt-2 text-xs text-emerald-700 font-bold flex items-center gap-2">
                      <Wallet className="w-4 h-4 flex-shrink-0" />
                      Total Sync+ savings on this order: {formatCurrency(scheduleDiscount + Math.round(poolSavings) + poolFeeDiscount)}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400">Your anonymous feedback helps restaurants improve their offerings. Spicy items marked with a chilli.</p>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100">
                  <Button
                    variant="primary"
                    fullWidth
                    size="lg"
                    className="bg-orange-500 hover:bg-orange-600 font-black gap-2"
                    onClick={handlePlaceOrder}
                    disabled={placing || placed}
                  >
                    {placing ? 'Placing order…' : cartState.scheduledFor ? 'Place Scheduled Order' : poolJoined ? 'Place Pooled Order' : 'Proceed to Pay'}
                    {!placing && !placed && <Truck className="w-4 h-4" />}
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 mt-3">
                    <Shield className="w-3.5 h-3.5" /> Secure payment
                    <span>•</span>
                    <Tag className="w-3.5 h-3.5" /> Sync+ savings applied
                    <span>•</span>
                    <Clock className="w-3.5 h-3.5" /> On-time
                  </div>
                </div>
              </Card>

              {/* delivering to */}
              {address && (
                <Card className="p-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">Deliver to</h4>
                  <p className="text-sm font-bold text-slate-900">{address.label}</p>
                  <p className="text-xs text-slate-500">{address.address}</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Schedule Modal: visual timeline with peak vs off-peak ── */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowScheduleModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 max-h-[85vh] overflow-y-auto animate-scale-in z-modal">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl z-10">
              <div>
                <h2 className="font-black text-slate-900">Plan Ahead & Save</h2>
                <p className="text-xs text-slate-500">Off-peak slots = kitchen lull = bigger discount</p>
              </div>
              <button onClick={() => setShowScheduleModal(false)} className="p-2 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-5">
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Delivery date</label>
                <input
                  type="date"
                  value={selectedDate.toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(new Date(e.target.value))}
                  min={new Date().toISOString().split('T')[0]}
                  max={new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]}
                  className="input mt-1.5"
                />
              </div>

              {/* Timeline slider — peak vs off-peak with dynamic badges */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">Time slots</label>
                <div className="relative">
                  {/* hour axis */}
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 px-1">
                    <span>11 AM</span><span>2 PM</span><span>5 PM</span><span>8 PM</span><span>11 PM</span>
                  </div>
                  {/* peak shading: 12-2PM and 7-9PM */}
                  <div className="relative h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="absolute left-[8%] w-[17%] h-full bg-orange-200" title="Peak lunch" />
                    <div className="absolute left-[62%] w-[17%] h-full bg-orange-200" title="Peak dinner" />
                  </div>
                  <div className="flex justify-between text-[9px] font-bold text-orange-400 mt-0.5 px-1">
                    <span className="ml-[8%]">peak</span>
                    <span className="ml-auto mr-[21%]">peak</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
                  {slotTimeline.map((slot) => {
                    const selected = selectedSlot?.start === slot.start;
                    const saveAmt = scheduleSavingsAmount(subtotal, slot);
                    return (
                      <button
                        key={slot.start}
                        onClick={() => setSelectedSlot(slot)}
                        className={cn(
                          'p-2 rounded-xl border text-center transition-all relative',
                          selected
                            ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200'
                            : slot.peak === 'off-peak'
                              ? 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-400'
                              : slot.peak === 'peak'
                                ? 'border-slate-200 bg-white hover:border-slate-300'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                        )}
                      >
                        <div className="text-[11px] font-extrabold text-slate-800">{slot.label}</div>
                        {slot.discountPercent > 0 ? (
                          <div className="text-[10px] font-black text-emerald-600 mt-0.5">
                            save {formatCurrency(saveAmt)}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 mt-0.5">no discount</div>
                        )}
                        {selected && <Check className="w-3.5 h-3.5 text-orange-500 absolute top-1 right-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {scheduleCopy && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700 font-medium">
                  {scheduleCopy}
                </div>
              )}

              <Button
                variant="primary"
                fullWidth
                size="lg"
                className="bg-orange-500 hover:bg-orange-600 font-black"
                disabled={!selectedSlot}
                onClick={() => {
                  if (selectedSlot) {
                    setSchedule(selectedDate, { start: selectedSlot.start, end: selectedSlot.end, discountPercent: selectedSlot.discountPercent });
                    setShowScheduleModal(false);
                  }
                }}
              >
                {selectedSlot ? `Confirm ${selectedSlot.label}${selectedSlot.discountPercent > 0 ? ` · ${selectedSlot.discountPercent}% OFF` : ''}` : 'Select a slot'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
