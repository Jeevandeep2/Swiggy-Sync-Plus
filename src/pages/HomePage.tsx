import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, MapPin, ArrowRight, UtensilsCrossed, Sparkles, SlidersHorizontal, Users,
  Radar, CalendarClock, Star
} from 'lucide-react';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { topPicks } from '../engine/recommendation';
import { runRadar, effectiveWaitMinutes } from '../engine/availability';
import { restaurants } from '../data/restaurants';
import { loadOrders } from '../data/orderStore';
import { cn } from '../utils/cn';

// "What's on your mind?" categories (Image 8)
const foodMindCategories = [
  { name: 'Biryani', icon: '🍲' },
  { name: 'North Indian', icon: '🫓' },
  { name: 'South Indian', icon: '🫔' },
  { name: 'Pizzas', icon: '🍕' },
  { name: 'Burgers', icon: '🍔' },
  { name: 'Desserts', icon: '🍰' },
  { name: 'Cakes', icon: '🎂' },
  { name: 'Pastry', icon: '🥐' },
  { name: 'Noodles', icon: '🍜' },
  { name: 'Pasta', icon: '🍝' },
  { name: 'Salad', icon: '🥗' },
  { name: 'Dosa', icon: '🥞' },
  { name: 'Shawarma', icon: '🌯' },
  { name: 'Kebab', icon: '🍢' },
  { name: 'Idli', icon: '⚪' },
];

export function HomePage() {
  const { state: authState } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [, setOrders] = useState(0);

  useEffect(() => setOrders(loadOrders().length), []);

  const firstName = authState.user?.name.split(' ')[0] ?? 'there';

  // personalized picks from the recommendation engine
  const picks = useMemo(
    () => topPicks(authState.user?.preferences, [], 6),
    [authState.user?.preferences]
  );

  const filteredRestaurants = restaurants.filter((restaurant) => {
    let matchesFilter = true;
    if (selectedFilter === 'fast') matchesFilter = restaurant.deliveryTime <= 25 && restaurant.isOpen;
    else if (selectedFilter === 'ratings') matchesFilter = restaurant.rating >= 4.5;
    else if (selectedFilter === 'pure-veg') matchesFilter = restaurant.tags.includes('pure-veg');
    else if (selectedFilter === 'offers') matchesFilter = Boolean(restaurant.discount);
    else if (selectedFilter === 'free-del') matchesFilter = restaurant.deliveryFee === 0;

    const matchesSearch = !searchQuery ||
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisines.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  // rush-hour chips: kitchens currently bottlenecked (live telemetry)
  const rushKitchens = restaurants.filter((r) => r.isOpen && effectiveWaitMinutes(r) > 40);

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Hero Banner (Image 7) */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white pt-8 pb-12 px-4 shadow-md relative overflow-hidden">
        <div className="container-page relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-3">
              Order food & groceries. Discover best restaurants. <span className="text-amber-200">Sync it!</span>
            </h1>
            <p className="text-orange-100 text-sm sm:text-base font-medium">
              Unlimited free delivery with Swiggy ONE. Up to 60% OFF on top restaurants.
            </p>

            <div className="mt-6 bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row items-center gap-2 border border-orange-200">
              <div className="flex items-center gap-2 px-3 py-2 text-slate-700 w-full sm:w-auto border-b sm:border-b-0 sm:border-r border-slate-200">
                <MapPin className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <span className="text-xs font-bold truncate max-w-[150px]">Koramangala, Bangalore</span>
              </div>
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search for restaurant, item or dish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-transparent text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none"
                />
              </div>
              <Button variant="primary" className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 font-extrabold text-xs px-6 py-3 rounded-xl shadow-md">
                SEARCH
              </Button>
            </div>
          </div>

          {/* 4 Entry Cards (Image 7) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <Link to="/" className="bg-white rounded-2xl p-4 text-slate-900 shadow-lg border border-orange-100 hover:shadow-xl transition-all group flex flex-col justify-between">
              <div>
                <span className="bg-orange-100 text-orange-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">UPTO 60% OFF</span>
                <h3 className="font-black text-lg text-slate-900 mt-2 group-hover:text-orange-500 transition-colors">FOOD DELIVERY</h3>
                <p className="text-[11px] text-slate-500 font-medium">FROM RESTAURANTS</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-orange-500">ORDER NOW</span>
                <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            <Link to="/instamart" className="bg-white rounded-2xl p-4 text-slate-900 shadow-lg border border-orange-100 hover:shadow-xl transition-all group flex flex-col justify-between">
              <div>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">10 MINS DELIVERY</span>
                <h3 className="font-black text-lg text-slate-900 mt-2 group-hover:text-emerald-600 transition-colors">INSTAMART</h3>
                <p className="text-[11px] text-slate-500 font-medium">INSTANT GROCERY</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-emerald-600">SHOP NOW</span>
                <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            <Link to="/dineout" className="bg-white rounded-2xl p-4 text-slate-900 shadow-lg border border-orange-100 hover:shadow-xl transition-all group flex flex-col justify-between">
              <div>
                <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">UPTO 50% OFF</span>
                <h3 className="font-black text-lg text-slate-900 mt-2 group-hover:text-rose-600 transition-colors">DINEOUT</h3>
                <p className="text-[11px] text-slate-500 font-medium">EAT OUT & SAVE</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-rose-600">BOOK TABLE</span>
                <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            <Link to="/schedule" className="bg-white rounded-2xl p-4 text-slate-900 shadow-lg border border-orange-100 hover:shadow-xl transition-all group flex flex-col justify-between">
              <div>
                <span className="bg-purple-100 text-purple-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">SYNC+ EXCLUSIVE</span>
                <h3 className="font-black text-lg text-slate-900 mt-2 group-hover:text-purple-600 transition-colors">SCHEDULE & SAVE</h3>
                <p className="text-[11px] text-slate-500 font-medium">15% EXTRA OFF</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-purple-600">PRE-BOOK MEAL</span>
                <div className="w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="container-page pt-8">
        {/* ── Sync+ Feature strip (the four core features) ── */}
        <section className="mb-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Link to="/schedule" className="group bg-white border border-purple-100 rounded-2xl p-4 hover:border-purple-300 hover:shadow-md transition-all">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-2.5">
                <CalendarClock className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-black text-slate-900">Schedule & Save</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Pre-book meals, save up to 15%</p>
            </Link>
            <Link to="/cart" className="group bg-white border border-sky-100 rounded-2xl p-4 hover:border-sky-300 hover:shadow-md transition-all">
              <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-2.5">
                <Users className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-black text-slate-900">Shared Delivery</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Pool with neighbors, split the fee</p>
            </Link>
            <div className="group bg-white border border-amber-100 rounded-2xl p-4">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2.5">
                <Radar className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-black text-slate-900">Beat-the-Rush</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                {rushKitchens.length > 0
                  ? `${rushKitchens.length} kitchens rushed now — radar active`
                  : 'All kitchens calm right now'}
              </p>
            </div>
            <Link to="/group-order" className="group bg-white border border-indigo-100 rounded-2xl p-4 hover:border-indigo-300 hover:shadow-md transition-all">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-2.5">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-black text-slate-900">Friends Meal Circle</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Group carts, auto-split bills</p>
            </Link>
          </div>
        </section>

        {/* Section 1: "What's on your mind?" (Image 8) */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">{firstName}, what's on your mind?</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4">
            {foodMindCategories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setSearchQuery(cat.name)}
                className="flex flex-col items-center justify-center min-w-[80px] group transition-transform hover:scale-105"
              >
                <div className="w-20 h-20 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-4xl mb-2 group-hover:border-orange-400 group-hover:shadow-md transition-all">
                  {cat.icon}
                </div>
                <span className="text-xs font-bold text-slate-700 text-center truncate max-w-[85px]">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Section 2: Top picks for you (recommendation engine) */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">Top picks for {firstName}</h2>
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" /> powered by your taste
            </span>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4">
            {picks.map(({ restaurant, reason }) => (
              <div key={restaurant.id} className="min-w-[270px] max-w-[270px]">
                <div className="relative">
                  <RestaurantCard restaurant={restaurant} />
                  <span className="absolute -top-2 left-2 z-10 bg-slate-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> {reason}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Top restaurant chains (Image 8) */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">Top restaurant chains in Bangalore</h2>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4">
            {restaurants
              .filter((r) => r.tags.includes('top-rated'))
              .slice(0, 6)
              .map((restaurant) => (
                <div key={restaurant.id} className="min-w-[270px] max-w-[270px]">
                  <RestaurantCard restaurant={restaurant} />
                </div>
              ))}
          </div>
        </section>

        {/* Section 4: Live rush radar (only when kitchens are bottlenecked) */}
        {rushKitchens.length > 0 && (
          <section className="mb-12">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
                </span>
                <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <Radar className="w-5 h-5" /> Beat-the-Rush Radar — live kitchen load
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {rushKitchens.map((r) => {
                  const radar = runRadar(r, []);
                  return (
                    <div key={r.id} className="bg-white/15 backdrop-blur rounded-2xl p-4 border border-white/20">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-sm">{r.name}</p>
                        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">{effectiveWaitMinutes(r)} min</span>
                      </div>
                      {radar.topAlternative && (
                        <p className="text-xs text-white/85 mt-2">
                          Try <strong>{radar.topAlternative.restaurant.name}</strong> instead — ~{radar.topAlternative.restaurant.deliveryTime} min (save {radar.topAlternative.timeSaved} min)
                        </p>
                      )}
                      <Link to={`/restaurant/${r.id}`} className="inline-block mt-3 bg-white text-orange-600 text-[11px] font-black px-3 py-1.5 rounded-lg">
                        VIEW DETAILS
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Section 5: All restaurants + sticky filter bar (Image 8) */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Restaurants with online food delivery in Bangalore
            </h2>
            <span className="text-xs font-bold text-slate-500">{filteredRestaurants.length} Places Found</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 sticky top-[108px] z-dropdown bg-slate-50/90 backdrop-blur-md py-2 -mx-4 px-4">
            <button className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shadow-sm">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
            </button>

            {[
              { id: 'all', label: 'All Places' },
              { id: 'fast', label: 'Fast Delivery (≤25m)' },
              { id: 'ratings', label: 'Ratings 4.5+' },
              { id: 'pure-veg', label: 'Pure Veg' },
              { id: 'offers', label: 'Offers & Discounts' },
              { id: 'free-del', label: 'Free Delivery (Swiggy One)' },
            ].map((filter) => {
              const isSelected = selectedFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl border text-xs font-extrabold whitespace-nowrap transition-all shadow-sm',
                    isSelected
                      ? 'border-orange-500 bg-orange-50 text-orange-600 ring-1 ring-orange-400'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                  )}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <UtensilsCrossed className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h3 className="font-extrabold text-slate-800 text-lg mb-1">No restaurants match your filter</h3>
              <p className="text-slate-500 text-xs">Try selecting a different filter or clearing your search query.</p>
              <button onClick={() => { setSelectedFilter('all'); setSearchQuery(''); }} className="mt-4 text-xs font-extrabold text-orange-500 hover:underline">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </section>

        {/* Sync+ Special Features Callout */}
        <section className="mb-12">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden border border-slate-800">
            <div className="relative z-10 max-w-2xl">
              <span className="bg-orange-500 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-3">
                Sync+ Smart Features
              </span>
              <h3 className="text-2xl sm:text-3xl font-black mb-2">Upgrade your ordering experience</h3>
              <p className="text-slate-300 text-xs sm:text-sm mb-6">
                Group order with friends, split bills effortlessly, schedule meals with 15% discount, or get personalized AI nutritional meal plans.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link to="/group-order" className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition-colors flex items-center gap-2">
                  <Users className="w-4 h-4" /> Friends Meal Circle
                </Link>
                <Link to="/meal-planner" className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition-colors flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> AI Meal Planner
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
