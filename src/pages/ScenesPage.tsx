import { useState } from 'react';
import { Calendar, MapPin, Ticket, Sparkles, Music, PartyPopper, Utensils, Compass, Flame } from 'lucide-react';

interface EventItem {
  id: string;
  title: string;
  category: string;
  date: string;
  venue: string;
  location: string;
  price: number;
  discount?: string;
  imageUrl: string;
  isTrending?: boolean;
}

const mockEvents: EventItem[] = [
  {
    id: 'e1',
    title: 'Christmas Gala Night & DJ Party 2026',
    category: 'Parties',
    date: '25 DEC • 08:00 PM',
    venue: 'Boho Rooftop Club',
    location: 'Koramangala, Bangalore',
    price: 999,
    discount: 'FLAT ₹250 OFF',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&h=350&fit=crop',
    isTrending: true
  },
  {
    id: 'e2',
    title: 'Candlelight Acoustic Live Session featuring J. Rao',
    category: 'Music',
    date: '18 DEC • 07:30 PM',
    venue: 'Middle Room Acoustic Bar',
    location: 'Indiranagar, Bangalore',
    price: 499,
    discount: '20% OFF ON WINE',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=350&fit=crop',
    isTrending: true
  },
  {
    id: 'e3',
    title: 'Resin Art & Ceramic Pottery Workshop',
    category: 'Workshops',
    date: '21 DEC • 11:00 AM',
    venue: 'Art Studio Hub',
    location: 'HSR Layout, Bangalore',
    price: 1299,
    imageUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=500&h=350&fit=crop'
  },
  {
    id: 'e4',
    title: 'Gourmet Chef\'s Table & Wine Pairing Masterclass',
    category: 'Culinary',
    date: '22 DEC • 01:00 PM',
    venue: 'Cavore Fine Dining',
    location: 'UB City, Bangalore',
    price: 2499,
    discount: 'LIMITED SEATS',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&h=350&fit=crop',
    isTrending: true
  }
];

export function ScenesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookedEvent, setBookedEvent] = useState<EventItem | null>(null);

  const categories = [
    { name: 'All', icon: Sparkles },
    { name: 'Parties', icon: PartyPopper },
    { name: 'Music', icon: Music },
    { name: 'Workshops', icon: Compass },
    { name: 'Culinary', icon: Utensils }
  ];

  const filteredEvents = selectedCategory === 'All'
    ? mockEvents
    : mockEvents.filter(e => e.category === selectedCategory);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen pb-20">
      {/* Top Dark Hero Banner matching Image 14 */}
      <div className="bg-gradient-to-b from-purple-950 via-slate-950 to-slate-950 pt-8 pb-10 px-4 border-b border-purple-900/30">
        <div className="container-page">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300">
              SCENES
            </span>
            <span className="bg-purple-900/60 text-purple-300 border border-purple-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
              Events & Nightlife
            </span>
          </div>
          <p className="text-slate-400 text-sm max-w-xl mb-6">
            Discover concerts, rooftop parties, pottery workshops, and exclusive chef tables near you.
          </p>

          {/* Featured Promo Card matching Image 14 */}
          <div className="bg-gradient-to-r from-purple-900/80 to-pink-900/80 border border-purple-500/40 rounded-3xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md">
            <div className="relative z-10 max-w-md">
              <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-3">
                FLAT ₹750 OFF WITH SYNC+
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                Christmas & New Year Scenes 2026
              </h2>
              <p className="text-purple-200 text-xs sm:text-sm mb-4">
                Pre-book passes for top club parties, live bands and workshops across Bangalore.
              </p>
              <button className="bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg hover:brightness-110 transition-all">
                EXPLORE ALL SCENES
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        {/* Top Venues Row */}
        <div className="mb-10">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Top Venues Near You</h3>
          <div className="grid grid-cols-3 gap-3">
            {['CAVORE', 'MIDDLE ROOM', 'BO Boho Bar'].map((venue) => (
              <div key={venue} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center hover:border-purple-500/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-purple-950 border border-purple-500/40 mx-auto mb-2 flex items-center justify-center text-purple-400 font-bold text-xs">
                  ★
                </div>
                <div className="font-bold text-xs text-white">{venue}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg ring-2 ring-purple-400/30'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((event) => (
            <div key={event.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-purple-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                  {event.isTrending && (
                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-black px-2.5 py-1 rounded-md flex items-center gap-1 uppercase">
                      <Flame className="w-3 h-3 fill-white" /> Trending
                    </span>
                  )}
                  {event.discount && (
                    <span className="absolute top-3 right-3 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase">
                      {event.discount}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="text-xs font-bold text-purple-400 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {event.date}
                  </div>
                  <h4 className="font-extrabold text-base text-white mb-2">{event.title}</h4>
                  <div className="text-xs text-slate-400 flex items-center gap-1 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {event.venue}, {event.location}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-800/60 mt-2">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Starts from</span>
                  <span className="text-lg font-black text-white">₹{event.price}</span>
                </div>
                <button
                  onClick={() => setBookedEvent(event)}
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors shadow-lg shadow-purple-900/30"
                >
                  <Ticket className="w-4 h-4" /> Book Tickets
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ticket Modal */}
      {bookedEvent && (
        <div className="fixed inset-0 z-modal bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-white shadow-2xl relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-lg text-purple-300">Ticket Confirmation</h3>
              <button onClick={() => setBookedEvent(null)} className="text-slate-400 hover:text-white text-xl font-bold">×</button>
            </div>
            <div className="bg-purple-950/50 border border-purple-500/30 rounded-2xl p-4 mb-4">
              <h4 className="font-bold text-sm text-white mb-1">{bookedEvent.title}</h4>
              <p className="text-xs text-purple-300 mb-2">{bookedEvent.date}</p>
              <p className="text-xs text-slate-400">{bookedEvent.venue}</p>
            </div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs text-slate-400">Total payable (1 Pass):</span>
              <span className="text-xl font-extrabold text-amber-400">₹{bookedEvent.price}</span>
            </div>
            <button
              onClick={() => setBookedEvent(null)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold py-3 rounded-xl shadow-lg"
            >
              Pay & Confirm Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
