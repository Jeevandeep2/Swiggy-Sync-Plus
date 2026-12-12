import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star, Clock, MapPin, Search, X, Minus, Plus, ArrowRightLeft,
  Leaf, Flame, Truck, Share2, ChevronLeft
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn, formatCurrency, formatDuration } from '../utils/cn';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getRestaurant, getMenuForRestaurant } from '../data/restaurants';
import { runRadar, kotLabel } from '../engine/availability';

export function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state: cartState, addItem, updateQuantity, getItemCount, getTotal } = useCart();
  const { state: authState } = useAuth();

  const restaurant = id ? getRestaurant(id) : undefined;
  const menu = useMemo(() => (restaurant ? getMenuForRestaurant(restaurant.id) : []), [restaurant]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [showRadarCard, setShowRadarCard] = useState(true);
  const [migrationDone, setMigrationDone] = useState(false);

  // cart items of THIS restaurant only
  const myCartItems = cartState.items;

  const categories = useMemo(() => {
    const set = new Set(menu.map((m) => m.category));
    return ['All', ...Array.from(set)];
  }, [menu]);

  const filteredItems = menu.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = !vegOnly || item.isVeg;
    return matchesCat && matchesSearch && matchesVeg;
  });

  // keep cart sidebar visible on mobile via sticky bar
  const itemCount = getItemCount();
  const total = getTotal();

  // Beat-the-Rush radar (closed or bottlenecked)
  const radar = useMemo(
    () => (restaurant ? runRadar(restaurant, myCartItems) : null),
    [restaurant, myCartItems]
  );

  // if the user migrated here via the radar, show confirmation
  useEffect(() => {
    if (id) setMigrationDone(false);
  }, [id]);

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-black text-slate-900 mb-2">Restaurant not found</h2>
          <Link to="/"><Button variant="primary" className="bg-orange-500 hover:bg-orange-600 font-bold">Back to home</Button></Link>
        </div>
      </div>
    );
  }

  const kot = kotLabel(restaurant.kitchen.kotVolume);
  const qtyOf = (itemId: string) => cartState.items.find((i) => i.menuItem.id === itemId)?.quantity ?? 0;

  const handleAdd = (itemId: string) => {
    const item = menu.find((m) => m.id === itemId);
    if (item) addItem(item, restaurant.id);
  };

  const handleQty = (itemId: string, delta: 1 | -1) => {
    const idx = cartState.items.findIndex((i) => i.menuItem.id === itemId);
    if (idx < 0) return;
    updateQuantity(idx, cartState.items[idx].quantity + delta);
  };

  const firstName = authState.user?.name.split(' ')[0] ?? 'there';

  return (
    <div className="bg-slate-50 min-h-screen pb-28 lg:pb-8">
      {/* Hero */}
      <div className="relative h-64 lg:h-80">
        <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-md hover:bg-white transition-colors"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5 text-slate-800" />
        </button>
        <button
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-md hover:bg-white transition-colors"
          aria-label="Share"
        >
          <Share2 className="w-4 h-4 text-slate-800" />
        </button>

        <div className="absolute bottom-0 left-0 right-0">
          <div className="container-page pb-5 text-white">
            <h1 className="text-2xl lg:text-4xl font-black tracking-tight">{restaurant.name}</h1>
            <p className="text-white/80 text-sm mt-1 font-medium">{restaurant.cuisines.join(' • ')}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm mt-3 font-bold">
              <span className="flex items-center gap-1.5 bg-emerald-600 px-2 py-0.5 rounded-lg">
                <Star className="w-4 h-4 fill-white" /> {restaurant.rating.toFixed(1)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {radar && (radar.bottlenecked || radar.closed) ? `${radar.waitMinutes} min` : formatDuration(restaurant.deliveryTime)}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {restaurant.distance} km · {restaurant.coordinates.address.split(',')[0]}
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4" /> {restaurant.deliveryFee === 0 ? 'Free delivery' : formatCurrency(restaurant.deliveryFee)}
              </span>
              {!restaurant.isOpen && (
                <span className="bg-red-600 px-2 py-0.5 rounded-lg text-xs font-black">CLOSED</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-page mt-6">
        {/* ── Beat-the-Rush Radar card ── */}
        {radar && (radar.bottlenecked || radar.closed) && radar.topAlternative && showRadarCard && (
          <Card className="mb-6 border-amber-300 bg-amber-50 overflow-hidden">
            <div className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 font-black">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-black text-slate-900 text-sm">
                    {radar.closed ? 'Closed right now' : `High rush — ${radar.waitMinutes} min wait`}
                  </h3>
                  <button onClick={() => setShowRadarCard(false)} className="text-slate-400 hover:text-slate-600" aria-label="Dismiss">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Get similar {restaurant.cuisines[0]} from{' '}
                  <strong>{radar.topAlternative.restaurant.name}</strong> in ~{radar.topAlternative.restaurant.deliveryTime} min — save{' '}
                  {radar.topAlternative.timeSaved} min. Match score {radar.topAlternative.matchScore}%.
                </p>
                {migrationDone && (
                  <p className="text-xs text-emerald-700 font-bold mt-2">✓ Cart migrated — your items were swapped to equivalents.</p>
                )}
                <div className="flex flex-wrap gap-2 mt-3">
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 font-extrabold"
                    onClick={() => {
                      // one-tap cart migration: CartContext auto-clears the old
                      // restaurant's items on the first cross-restaurant add
                      for (const m of radar.migratedDishes) {
                        addItem(m.to, radar.topAlternative!.restaurant.id);
                      }
                      setMigrationDone(true);
                    }}
                    disabled={migrationDone || radar.migratedDishes.length === 0}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    {myCartItems.length > 0 ? 'Migrate cart there' : 'Switch restaurant'}
                  </Button>
                  <Link to={`/restaurant/${radar.topAlternative.restaurant.id}`}>
                    <Button variant="secondary" size="sm" className="font-bold">Open {radar.topAlternative.restaurant.name}</Button>
                  </Link>
                </div>
              </div>
            </div>
            {/* alternative chips */}
            {radar.alternatives.length > 1 && (
              <div className="px-4 pb-4 flex gap-2 overflow-x-auto no-scrollbar">
                {radar.alternatives.slice(1).map((alt) => (
                  <Link
                    key={alt.restaurant.id}
                    to={`/restaurant/${alt.restaurant.id}`}
                    className="flex-shrink-0 bg-white border border-amber-200 rounded-xl px-3 py-2 hover:border-amber-400 transition-colors"
                  >
                    <p className="text-xs font-extrabold text-slate-800">{alt.restaurant.name}</p>
                    <p className="text-[10px] text-slate-500">{alt.restaurant.deliveryTime} min · ★ {alt.restaurant.rating}</p>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Info strip: kitchen telemetry */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className={cn(
            'text-xs font-extrabold px-3 py-1.5 rounded-full',
            kot.tone === 'calm' ? 'bg-emerald-50 text-emerald-700' : kot.tone === 'busy' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'
          )}>
            {kot.label} · {restaurant.kitchen.kotVolume} KOT
          </span>
          <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full">
            Prep ~{restaurant.kitchen.avgPrepTime} min/dish
          </span>
          <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full">
            {'₹'.repeat(restaurant.priceBand)}
          </span>
          {restaurant.discount && (
            <span className="text-xs font-black text-orange-600 bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-full">
              {restaurant.discount}
            </span>
          )}
        </div>

        {/* Search + veg filter */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Search in ${restaurant.name}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2.5 rounded-xl border-2 text-xs font-black transition-all',
              vegOnly ? 'border-green-600 bg-green-50 text-green-700' : 'border-slate-200 bg-white text-slate-600'
            )}
            aria-pressed={vegOnly}
          >
            <Leaf className="w-4 h-4" /> VEG ONLY
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4 -mx-4 px-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border',
                selectedCategory === cat
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu list */}
        {filteredItems.length === 0 ? (
          <Card className="p-10 text-center">
            <Search className="w-10 h-10 mx-auto text-slate-300 mb-3" />
            <p className="font-bold text-slate-700">No dishes match "{searchQuery || 'filters'}"</p>
            <button onClick={() => { setSearchQuery(''); setVegOnly(false); setSelectedCategory('All'); }} className="mt-2 text-xs font-black text-orange-500">
              Clear search & filters
            </button>
          </Card>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {filteredItems.map((item) => {
              const qty = qtyOf(item.id);
              return (
                <Card key={item.id} className="overflow-visible">
                  <div className="flex gap-4 p-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {item.isVeg ? (
                          <span className="w-4 h-4 border-[1.5px] border-green-600 rounded-[4px] flex items-center justify-center flex-shrink-0">
                            <span className="w-2 h-2 bg-green-600 rounded-full" />
                          </span>
                        ) : (
                          <span className="w-4 h-4 border-[1.5px] border-red-600 rounded-[4px] flex items-center justify-center flex-shrink-0">
                            <span className="w-2 h-2 bg-red-600 rounded-[2px]" />
                          </span>
                        )}
                        {item.vector && item.vector.spiceLevel >= 2 && (
                          <Flame className="w-3.5 h-3.5 text-orange-500" aria-label="spicy" />
                        )}
                        {item.tags.includes('signature') && (
                          <span className="bg-amber-100 text-amber-800 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">Bestseller</span>
                        )}
                      </div>
                      <h3 className="font-extrabold text-slate-900 mt-1.5 text-[15px]">{item.name}</h3>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">
                        {formatCurrency(item.price)}
                        {item.originalPrice && <span className="text-slate-400 line-through font-medium text-xs ml-1.5">{formatCurrency(item.originalPrice)}</span>}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
                      {item.nutrition && (
                        <p className="text-[10px] text-slate-400 mt-1.5 font-semibold">
                          {item.nutrition.calories} kcal · P {item.nutrition.protein}g · C {item.nutrition.carbs}g · F {item.nutrition.fat}g
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className="relative">
                        <img src={item.imageUrl} alt={item.name} className="w-28 h-24 lg:w-32 lg:h-28 rounded-xl object-cover" />
                        {qty === 0 ? (
                          <button
                            onClick={() => handleAdd(item.id)}
                            className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-white border border-slate-200 hover:border-green-600 hover:text-green-700 text-green-600 font-black text-xs px-6 py-1.5 rounded-lg shadow-md transition-colors flex items-center gap-1"
                          >
                            ADD <Plus className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-green-600 text-white font-black text-xs rounded-lg shadow-md flex items-center overflow-hidden">
                            <button onClick={() => handleQty(item.id, -1)} className="px-2.5 py-1.5 hover:bg-green-700" aria-label="Decrease">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2">{qty}</span>
                            <button onClick={() => handleQty(item.id, 1)} className="px-2.5 py-1.5 hover:bg-green-700" aria-label="Increase">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky cart bar (mobile) / floating summary */}
      {itemCount > 0 && (
        <div className="fixed bottom-16 lg:bottom-6 left-0 right-0 z-fixed px-4">
          <div className="container-page px-0 sm:px-4">
            <Link
              to="/cart"
              className="block max-w-2xl mx-auto bg-green-600 hover:bg-green-700 text-white rounded-2xl shadow-2xl px-5 py-3.5 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <p className="text-xs font-bold opacity-90">{itemCount} item{itemCount > 1 ? 's' : ''} · {formatCurrency(total)}</p>
                  <p className="text-sm font-black">View cart{cartState.timeSlot ? ` · ${cartState.timeSlot.discountPercent}% scheduled` : ''}</p>
                </div>
                <span className="font-black text-sm flex items-center gap-1.5">
                  {firstName}'s cart <ArrowRightLeft className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
