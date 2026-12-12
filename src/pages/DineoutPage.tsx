import { useState } from 'react';
import { Search, MapPin, Calendar, Star, Filter, Sparkles, CheckCircle2 } from 'lucide-react';

interface DineoutRestaurant {
  id: string;
  name: string;
  cuisine: string;
  location: string;
  rating: number;
  reviewsCount: number;
  costForTwo: number;
  discount: string;
  bankOffer?: string;
  imageUrl: string;
  mood: string;
  hasWalkinDiscount: boolean;
}

const dineoutMoods = [
  { id: 'cafes', label: 'Comfy Cafes', icon: '☕' },
  { id: 'nightlife', label: 'Nightlife & Drinks', icon: '🍸' },
  { id: 'buffet', label: 'Buffet Dining', icon: '🍱' },
  { id: 'rooftop', label: 'Rooftop Places', icon: '🌃' },
  { id: 'family', label: 'Dine with Fam', icon: '👨‍👩‍👧‍👦' },
  { id: 'asian', label: 'Asian Flavours', icon: '🥢' }
];

const mockDineoutRestaurants: DineoutRestaurant[] = [
  {
    id: 'd1',
    name: 'Cha - Hong Kong Eating House',
    cuisine: 'Chinese, Sushi',
    location: 'Sobha Mall, St. Marks Road, Bangalore',
    rating: 4.7,
    reviewsCount: 362,
    costForTwo: 1400,
    discount: 'Flat 25% off on total bill',
    bankOffer: 'Up to 10% off with bank offers',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&h=350&fit=crop',
    mood: 'asian',
    hasWalkinDiscount: true
  },
  {
    id: 'd2',
    name: 'Punjab Grill',
    cuisine: 'North Indian, Biryani',
    location: '100ft Road, Indiranagar, Bangalore',
    rating: 4.6,
    reviewsCount: 520,
    costForTwo: 2000,
    discount: 'Flat 20% off on pre-booking',
    bankOffer: 'Up to 15% off with bank offers',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&h=350&fit=crop',
    mood: 'family',
    hasWalkinDiscount: false
  },
  {
    id: 'd3',
    name: 'Dave & Buster\'s Community Bar',
    cuisine: 'American, Fast Food, Cocktails',
    location: '80ft Road, Koramangala, Bangalore',
    rating: 4.5,
    reviewsCount: 890,
    costForTwo: 1600,
    discount: 'Flat 30% off on walk-in',
    bankOffer: 'Up to 10% off with bank offers',
    imageUrl: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=500&h=350&fit=crop',
    mood: 'nightlife',
    hasWalkinDiscount: true
  },
  {
    id: 'd4',
    name: 'Yauatcha Fine Dining',
    cuisine: 'Cantonese, Asian, Dim Sum',
    location: '1MG Lido Mall, MG Road, Bangalore',
    rating: 4.8,
    reviewsCount: 1200,
    costForTwo: 3000,
    discount: 'Flat 15% off on pre-booking',
    bankOffer: 'Up to 20% off with HDFC Card',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&h=350&fit=crop',
    mood: 'asian',
    hasWalkinDiscount: false
  },
  {
    id: 'd5',
    name: 'Toit Brewpub',
    cuisine: 'Microbrewery, Pizza, Finger Food',
    location: 'Indiranagar, Bangalore',
    rating: 4.7,
    reviewsCount: 4500,
    costForTwo: 1800,
    discount: 'Flat 20% off on total bill',
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=500&h=350&fit=crop',
    mood: 'nightlife',
    hasWalkinDiscount: true
  }
];

export function DineoutPage() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingModalRestaurant, setBookingModalRestaurant] = useState<DineoutRestaurant | null>(null);
  const [guestCount, setGuestCount] = useState(2);
  const [bookingTime, setBookingTime] = useState('08:00 PM');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const filteredRestaurants = mockDineoutRestaurants.filter((r) => {
    const matchesMood = !selectedMood || r.mood === selectedMood;
    const matchesSearch = !searchQuery || r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMood && matchesSearch;
  });

  const handleBookTable = () => {
    setBookingConfirmed(true);
    setTimeout(() => {
      setBookingConfirmed(false);
      setBookingModalRestaurant(null);
    }, 2500);
  };

  return (
    <div className="bg-surface-1 min-h-screen pb-16">
      {/* Dineout Banner matching Image 6 & Image 1 */}
      <div className="bg-gradient-to-r from-amber-900 via-rose-950 to-stone-900 text-white py-12 px-4 relative overflow-hidden">
        <div className="container-page relative z-10">
          <div className="max-w-2xl">
            <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-widest inline-block mb-3">
              Dineout • Eat Out & Save Big
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
              Explore Top Dining Out Restaurants in Bangalore
            </h1>
            <p className="text-stone-300 text-sm sm:text-base mb-6">
              Pre-book tables, get instant walk-in discounts up to 30%, and pay bills directly to earn extra cashback.
            </p>

            {/* Quick Search */}
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by restaurant name, cuisine or area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder-gray-400 font-medium shadow-xl focus:outline-none focus:ring-4 focus:ring-rose-500/40 text-base"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        {/* Mood Categories matching Image 6 */}
        <div className="mb-10">
          <h2 className="text-xl font-extrabold text-slate-800 mb-4">What's your mood today?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {dineoutMoods.map((mood) => {
              const isSelected = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(isSelected ? null : mood.id)}
                  className={`p-4 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 text-center ${
                    isSelected
                      ? 'border-rose-600 bg-rose-50 ring-2 ring-rose-200 text-rose-700 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm text-slate-700'
                  }`}
                >
                  <span className="text-3xl">{mood.icon}</span>
                  <span className="text-xs font-bold">{mood.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold text-slate-800">Top Dining Places</span>
            <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full">
              {filteredRestaurants.length} Available
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> Filter
            </button>
            <button className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50">
              Pre-booking Offers
            </button>
            <button className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50">
              Walk-in Discounts
            </button>
            <button className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50">
              Rating 4.5+
            </button>
          </div>
        </div>

        {/* Dining Restaurants Cards Grid matching Image 6 & Image 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <div key={restaurant.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <div className="relative h-52 overflow-hidden group">
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-emerald-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md">
                    <Star className="w-3.5 h-3.5 fill-white" />
                    {restaurant.rating} ({restaurant.reviewsCount})
                  </div>

                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span className="truncate max-w-[220px]">{restaurant.location}</span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-extrabold text-slate-900 text-lg mb-1">{restaurant.name}</h3>
                  <p className="text-xs text-slate-500 font-medium mb-3">{restaurant.cuisine} • ₹{restaurant.costForTwo} for two</p>

                  <div className="space-y-2 mb-4">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        {restaurant.discount}
                      </span>
                      <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">SAVE</span>
                    </div>

                    {restaurant.bankOffer && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-xs font-medium text-blue-800 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                        {restaurant.bankOffer}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  onClick={() => setBookingModalRestaurant(restaurant)}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" /> Book a Table & Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Modal */}
      {bookingModalRestaurant && (
        <div className="fixed inset-0 z-modal bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-scale-in">
            {bookingConfirmed ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4 animate-bounce" />
                <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Table Reserved!</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Reservation confirmed at <strong>{bookingModalRestaurant.name}</strong> for {guestCount} Guests today at {bookingTime}.
                </p>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-bold text-emerald-800">
                  🎉 {bookingModalRestaurant.discount} applied to your table!
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{bookingModalRestaurant.name}</h3>
                    <p className="text-xs text-slate-500">{bookingModalRestaurant.location}</p>
                  </div>
                  <button
                    onClick={() => setBookingModalRestaurant(null)}
                    className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2"
                  >
                    ×
                  </button>
                </div>

                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 mb-5 text-xs font-bold text-rose-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-600" />
                  {bookingModalRestaurant.discount}
                </div>

                {/* Guest Selector */}
                <div className="mb-4">
                  <label className="text-xs font-bold text-slate-700 block mb-2">Number of Guests</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <button
                        key={num}
                        onClick={() => setGuestCount(num)}
                        className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                          guestCount === num ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slot */}
                <div className="mb-6">
                  <label className="text-xs font-bold text-slate-700 block mb-2">Select Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM'].map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setBookingTime(slot)}
                        className={`py-2 rounded-xl border text-xs font-bold ${
                          bookingTime === slot ? 'border-rose-600 bg-rose-50 border-rose-600 text-rose-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleBookTable}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3.5 rounded-xl shadow-lg transition-colors"
                >
                  Confirm Table Reservation
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
