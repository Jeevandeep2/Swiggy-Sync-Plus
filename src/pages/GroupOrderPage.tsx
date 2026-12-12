import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users, Plus, Share2, QrCode, Copy, Check, X, Truck, Clock, MapPin, Send,
  Loader2, Lock, Bell, MessageCircle, Wallet
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';
import { cn, formatCurrency } from '../utils/cn';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createSession, simulateJoin, computeSplit, itemizedReceipt, timeLeftLabel, type CircleState } from '../engine/mealCircle';
import { getRestaurant } from '../data/restaurants';
import { saveOrder } from '../data/orderStore';
import type { PlacedOrder } from '../types';

// Tiny inline QR placeholder renderer (grid pattern from code hash)
function QrPattern({ code }: { code: string }) {
  const cells = 21;
  const hash = Array.from(code).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
  const bits: boolean[] = [];
  let h = hash;
  for (let i = 0; i < cells * cells; i++) {
    h = (h * 1103515245 + 12345) % 2147483648;
    bits.push(h % 2 === 0);
  }
  return (
    <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${cells}, 1fr)`, width: 208, height: 208 }}>
      {bits.map((on, i) => {
        const row = Math.floor(i / cells);
        const col = i % cells;
        // finder patterns at 3 corners
        const inFinder =
          (row < 7 && col < 7) || (row < 7 && col >= cells - 7) || (row >= cells - 7 && col < 7);
        const finderRing =
          inFinder &&
          ((row === 0 || row === 6 || col === 0 || col === 6) ||
            (row >= 2 && row <= 4 && col >= 2 && col <= 4 &&
              (row === 2 || row === 4 || col === 2 || col === 4)));
        const fill = inFinder ? finderRing : on;
        return <div key={i} style={{ background: fill ? '#0f172a' : 'transparent' }} />;
      })}
    </div>
  );
}

export function GroupOrderPage() {
  const { state: cartState, getSubtotal, getItemCount } = useCart();
  const { state: authState } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'create' | 'join' | 'active'>('active');
  const [shareCode, setShareCode] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [circle, setCircle] = useState<CircleState | null>(null);
  const [placing, setPlacing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const subtotal = getSubtotal();
  const itemCount = getItemCount();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  // simulated realtime sync: friends join periodically while session is open
  useEffect(() => {
    if (!circle || circle.locked || circle.placed) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCircle((prev) => {
        if (!prev || prev.locked || prev.placed) return prev;
        const joined = simulateJoin(prev);
        if (joined !== prev) {
          const latest = joined.events[joined.events.length - 1];
          if (latest) {
            if (latest.type === 'participant_joined') showToast(`${latest.participantName} joined the circle 🎉`);
            else if (latest.type === 'item_added') showToast(`${latest.participantName} added ${latest.itemName}`);
          }
        }
        return joined;
      });
    }, 6000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [circle?.session.id, circle?.locked, circle?.placed, showToast, circle]);

  const hostName = authState.user?.name ?? 'Host';
  const restaurant = circle ? getRestaurant(circle.session.restaurantId) : undefined;

  const handleCreateSession = () => {
    if (itemCount === 0 || !cartState.restaurantId) return;
    setIsCreating(true);
    setTimeout(() => {
      const state = createSession(
        authState.user?.id ?? 'user-1',
        hostName,
        cartState.restaurantId!,
        cartState.items,
        subtotal
      );
      setCircle(state);
      setIsCreating(false);
      setActiveTab('active');
      setShowShareModal(true);
    }, 900);
  };

  const handleJoinSession = () => {
    if (!shareCode.trim()) return;
    showToast(`Joined circle ${shareCode.toUpperCase()} — add your items!`);
    setShareCode('');
    setActiveTab('active');
  };

  const copyShareCode = (code: string) => {
    navigator.clipboard?.writeText(`Join my Sync+ Meal Circle! Code: ${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lockCart = () => {
    setCircle((prev) =>
      prev
        ? {
            ...prev,
            locked: true,
            session: { ...prev.session, status: 'closed' },
            events: [...prev.events, { id: `ev-${Date.now()}`, type: 'bill_locked', participantName: hostName, at: Date.now() }],
          }
        : prev
    );
    showToast('Cart locked — no new items can be added. Bill split is final.');
  };

  const placeGroupOrder = () => {
    if (!circle) return;
    setPlacing(true);
    setTimeout(() => {
      const split = computeSplit(circle.session.participants);
      const order: PlacedOrder = {
        id: `ORD-G${Date.now().toString(36).toUpperCase()}`,
        userId: authState.user?.id ?? 'user-1',
        restaurantId: circle.session.restaurantId,
        restaurantName: getRestaurant(circle.session.restaurantId)?.name,
        items: circle.session.participants.flatMap((p) => p.items),
        status: 'confirmed',
        totalAmount: split.grandTotal,
        deliveryFee: getRestaurant(circle.session.restaurantId)?.deliveryFee ?? 29,
        discount: 0,
        deliveryAddress: authState.user?.addresses[0]
          ? {
              lat: authState.user.addresses[0].coordinates.lat,
              lng: authState.user.addresses[0].coordinates.lng,
              address: authState.user.addresses[0].address,
            }
          : { lat: 12.9352, lng: 77.6245, address: 'Koramangala, Bangalore' },
        createdAt: new Date(),
        estimatedDelivery: new Date(Date.now() + 35 * 60000),
        orderType: 'group',
        groupCode: circle.session.shareCode,
      };
      saveOrder(order);
      setCircle((prev) =>
        prev
          ? {
              ...prev,
              placed: true,
              session: { ...prev.session, status: 'ordered' },
              events: [...prev.events, { id: `ev-${Date.now()}`, type: 'order_placed', participantName: hostName, at: Date.now() }],
            }
          : prev
      );
      setPlacing(false);
      showToast('Group order placed! One delivery, split bills 🎉');
      setTimeout(() => navigate(`/tracking/${order.id}`), 1500);
    }, 1200);
  };

  const split = circle ? computeSplit(circle.session.participants) : null;
  const myShare = split?.perUser.find((u) => u.userId === (authState.user?.id ?? 'user-1'));

  // ── Empty cart state for create tab ──
  if (activeTab === 'create' && itemCount === 0 && !circle) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <div className="container-page py-4 pb-24 lg:pb-12">
          <h1 className="text-2xl font-black text-slate-900 mb-2">Friends Meal Circle</h1>
          <p className="text-sm text-slate-500 mb-6">Create group orders, split bills, and share delivery with friends</p>

          <Card className="p-8 text-center max-w-lg mx-auto">
            <Users className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <h3 className="font-black text-slate-900 text-lg mb-2">Your cart is empty</h3>
            <p className="text-sm text-slate-500 mb-6">Add items from a restaurant to start a group order</p>
            <Link to="/">
              <Button variant="primary" size="lg" className="gap-2 bg-orange-500 hover:bg-orange-600 font-extrabold">
                <Plus className="w-4 h-4" /> Browse Restaurants
              </Button>
            </Link>
          </Card>

          {/* Join still possible without cart */}
          <div className="max-w-md mx-auto mt-6">
            <Card className="p-6">
              <div className="text-center mb-4">
                <QrCode className="w-10 h-10 mx-auto text-indigo-500 mb-2" />
                <h3 className="font-extrabold text-slate-900">Have an invite code?</h3>
              </div>
              <Input
                placeholder="SYNC-ABC123"
                value={shareCode}
                onChange={(e) => setShareCode(e.target.value.toUpperCase())}
                leftIcon={<Users className="w-4 h-4" />}
              />
              <Button variant="secondary" fullWidth className="mt-3 font-bold" onClick={handleJoinSession} disabled={!shareCode.trim()}>
                Join Circle
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="container-page py-4 pb-24 lg:pb-12">
        <h1 className="text-2xl font-black text-slate-900 mb-2">Friends Meal Circle</h1>
        <p className="text-sm text-slate-500 mb-6">
          {circle
            ? 'Multiplayer cart — everyone adds in real time, bills split automatically'
            : 'Create group orders, split bills, and share delivery with friends'}
        </p>

        {/* ── No session yet: create from cart ── */}
        {!circle ? (
          <div className="max-w-2xl space-y-5">
            <Card className="p-4">
              <div className="flex gap-4">
                <img
                  src={getRestaurant(cartState.restaurantId ?? '')?.imageUrl ?? cartState.items[0]?.menuItem.imageUrl}
                  alt=""
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-extrabold text-slate-900">{getRestaurant(cartState.restaurantId ?? '')?.name ?? 'Your restaurant'}</h3>
                  <p className="text-sm text-slate-500">{itemCount} items • {formatCurrency(subtotal)}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 font-semibold">
                    <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" />{getRestaurant(cartState.restaurantId ?? '')?.deliveryTime ?? 25} min</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Delivery fee splits across everyone</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-indigo-50/70 border-indigo-200">
              <h4 className="font-black text-indigo-900 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" /> How Meal Circle works
              </h4>
              <ul className="text-sm text-indigo-800/80 space-y-2">
                {[
                  'Create a circle — get a shareable link + QR code',
                  'Friends join and add their own items with live toasts',
                  'Host locks the cart when everyone is done',
                  'One delivery. Bills split with proportional tax + UPI links',
                ].map((t, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center flex-shrink-0 font-black">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ul>
            </Card>

            <Button variant="primary" fullWidth size="lg" onClick={handleCreateSession} disabled={isCreating} className="gap-2 bg-indigo-600 hover:bg-indigo-700 font-black">
              {isCreating ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Creating Circle…</>
              ) : (
                <><Plus className="w-4 h-4" /> Start Meal Circle</>
              )}
            </Button>
          </div>
        ) : (
          /* ── Active circle view ── */
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              {/* status header */}
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={restaurant?.imageUrl} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    <div>
                      <h3 className="font-black text-slate-900">{restaurant?.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-mono font-black text-indigo-600">{circle.session.shareCode}</span>
                        <span>·</span>
                        <Clock className="w-3.5 h-3.5" />
                        {circle.locked ? 'Cart locked' : timeLeftLabel(circle.session.expiresAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="font-bold" onClick={() => setShowShareModal(true)}>
                      <Share2 className="w-3.5 h-3.5" /> Invite
                    </Button>
                    <Button variant="outline" size="sm" className="font-bold" onClick={() => setShowQrModal(true)}>
                      <QrCode className="w-3.5 h-3.5" /> QR
                    </Button>
                  </div>
                </div>

                {circle.placed && (
                  <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700 font-bold flex items-center gap-2">
                    <Check className="w-4 h-4" /> Group order placed! One delivery to {authState.user?.addresses[0]?.label}.
                  </div>
                )}
              </Card>

              {/* participants with live avatars */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-500" />
                    In the circle ({circle.session.participants.length})
                    {!circle.locked && !circle.placed && (
                      <span className="relative flex h-2 w-2 ml-1">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                    )}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-semibold">realtime sync</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {circle.session.participants.map((p) => (
                    <div key={p.userId} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <Avatar src={p.avatarUrl} name={p.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {p.name}{p.userId === authState.user?.id ? ' (You)' : ''}
                        </p>
                        <p className="text-[11px] text-slate-500">{formatCurrency(p.individualTotal)} · {p.items.reduce((n, ci) => n + ci.quantity, 0)} items</p>
                      </div>
                      {p.isHost && <span className="text-[9px] font-black bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded uppercase">Host</span>}
                    </div>
                  ))}
                </div>
              </Card>

              {/* live event feed */}
              <Card className="p-4">
                <h4 className="font-black text-slate-900 text-sm flex items-center gap-2 mb-3">
                  <Bell className="w-4 h-4 text-amber-500" /> Live activity
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {[...circle.events].reverse().map((ev) => (
                    <div key={ev.id} className="flex items-center gap-2 text-xs">
                      <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        {ev.type === 'participant_joined' ? <Users className="w-3 h-3" /> : ev.type === 'bill_locked' ? <Lock className="w-3 h-3" /> : ev.type === 'order_placed' ? <Send className="w-3 h-3" /> : <MessageCircle className="w-3 h-3" />}
                      </span>
                      <p className="text-slate-600">
                        <strong className="text-slate-900">{ev.participantName}</strong>{' '}
                        {ev.type === 'participant_joined' && 'joined the circle'}
                        {ev.type === 'item_added' && <>added <strong>{ev.itemName}</strong>{ev.amount ? ` (${formatCurrency(ev.amount)})` : ''}</>}
                        {ev.type === 'bill_locked' && 'locked the cart'}
                        {ev.type === 'order_placed' && 'placed the group order'}
                      </p>
                      <span className="ml-auto text-slate-300 font-semibold flex-shrink-0">
                        {new Date(ev.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* itemized receipt with per-user tags */}
              <Card className="p-4">
                <h4 className="font-black text-slate-900 text-sm mb-3">Itemized receipt</h4>
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {itemizedReceipt(circle.session.participants).map((line, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 truncate">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5" />
                        {line.itemName} ×{line.qty}
                        <span className="text-slate-400 font-semibold"> — {line.name}</span>
                      </span>
                      <span className="font-bold text-slate-800 flex-shrink-0 ml-2">{formatCurrency(line.amount)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* ── Bill split sidebar ── */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 space-y-4">
                {split && (
                  <Card className="p-0 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-indigo-50/60 flex items-center justify-between">
                      <h3 className="font-black text-slate-900">Bill split</h3>
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full uppercase">
                        {circle.session.participants.length} ways
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Items total</span>
                        <span className="font-bold">{formatCurrency(split.itemsSubtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Packaging</span>
                        <span className="font-bold">{formatCurrency(split.totalPackaging)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">GST (5%)</span>
                        <span className="font-bold">{formatCurrency(split.totalTax)}</span>
                      </div>
                      <div className="divider my-1" />
                      <div className="flex justify-between font-black text-slate-900">
                        <span>Grand total</span>
                        <span>{formatCurrency(split.grandTotal)}</span>
                      </div>

                      {/* per-user breakdown */}
                      <div className="mt-3 space-y-2">
                        {split.perUser.map((u) => (
                          <div key={u.userId} className={cn('p-3 rounded-xl border text-sm', u.userId === authState.user?.id ? 'border-indigo-300 bg-indigo-50/60' : 'border-slate-100 bg-slate-50/60')}>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-800">{u.name}{u.userId === authState.user?.id ? ' (You)' : ''}</span>
                              <span className="font-black text-slate-900">{formatCurrency(u.payable)}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              items {formatCurrency(u.itemsTotal)} + pkg {formatCurrency(u.packaging)} + tax {formatCurrency(u.tax)}
                            </p>
                            {u.userId !== authState.user?.id && !circle.placed && circle.locked && (
                              <a href={u.upiLink} className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-black text-indigo-600 hover:underline">
                                <Wallet className="w-3 h-3" /> Request via UPI
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-2">
                      {myShare && (
                        <p className="text-xs text-center text-slate-500 font-semibold">
                          You pay <strong className="text-slate-900">{formatCurrency(myShare.payable)}</strong>
                          {circle.session.participants.length > 1 && ` — everyone else pays their own share`}
                        </p>
                      )}
                      {!circle.locked && !circle.placed ? (
                        <Button variant="primary" fullWidth className="bg-slate-900 hover:bg-slate-800 font-black gap-2" onClick={lockCart}>
                          <Lock className="w-4 h-4" /> Lock Cart & Finalize
                        </Button>
                      ) : !circle.placed ? (
                        <Button variant="primary" fullWidth size="lg" className="bg-indigo-600 hover:bg-indigo-700 font-black gap-2" onClick={placeGroupOrder} disabled={placing}>
                          {placing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          {placing ? 'Placing group order…' : 'Place Group Order'}
                        </Button>
                      ) : (
                        <Button variant="primary" fullWidth className="bg-emerald-600 font-black gap-2" onClick={() => navigate('/orders')}>
                          <Truck className="w-4 h-4" /> View in Orders
                        </Button>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* toast */}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-toast bg-slate-900 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl animate-slide-up flex items-center gap-2 max-w-[90vw]">
          <Bell className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Share modal */}
      {showShareModal && circle && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowShareModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 animate-scale-in z-modal">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">Invite Friends</h2>
              <button onClick={() => setShowShareModal(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 text-center space-y-4">
              <div className="p-4 bg-indigo-50 rounded-2xl">
                <p className="text-xs text-indigo-500 font-black uppercase tracking-wider mb-2">Share code</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-2xl font-black text-indigo-700 tracking-widest">{circle.session.shareCode}</span>
                  <button onClick={() => copyShareCode(circle.session.shareCode)} className="p-2 hover:bg-indigo-100 rounded-lg" aria-label="Copy code">
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-indigo-600" />}
                  </button>
                </div>
                {copied && <p className="text-xs text-emerald-600 font-bold mt-1">Copied!</p>}
              </div>
              <p className="text-sm text-slate-500">Friends without the app can still add items via the browser link.</p>
              <div className="flex gap-3">
                <Button variant="primary" fullWidth className="bg-indigo-600 hover:bg-indigo-700 font-black gap-2" onClick={() => { setShowShareModal(false); setShowQrModal(true); }}>
                  <QrCode className="w-4 h-4" /> Show QR
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  className="font-black gap-2"
                  onClick={() => navigator.share?.({ title: 'Join my Sync+ Meal Circle', text: `Join my group order! Code: ${circle.session.shareCode}` })}
                >
                  <Share2 className="w-4 h-4" /> Share
                </Button>
              </div>
              <p className="text-[11px] text-slate-400">Code expires in {timeLeftLabel(circle.session.expiresAt)}</p>
            </div>
          </div>
        </div>
      )}

      {/* QR modal */}
      {showQrModal && circle && (
        <div className="fixed inset-0 z-modal">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowQrModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl w-full max-w-sm mx-4 animate-scale-in z-modal">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">Scan to Join</h2>
              <button onClick={() => setShowQrModal(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 flex flex-col items-center gap-4">
              <div className="bg-white p-4 rounded-2xl border-2 border-slate-100">
                <QrPattern code={circle.session.shareCode} />
              </div>
              <p className="font-mono font-black text-indigo-700 tracking-widest">{circle.session.shareCode}</p>
              <p className="text-xs text-slate-400 text-center">Point a camera at this QR — or type the code in the Join tab.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
