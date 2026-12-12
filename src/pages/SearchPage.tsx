import { useState, useEffect, useRef } from 'react';
import { Search, X, SlidersHorizontal, Star, Zap, Leaf, Tag, Flame } from 'lucide-react';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { cn } from '../utils/cn';
import type { Restaurant } from '../types';

const mockRestaurants: Restaurant[] = [
  {
    id: 'r1', name: 'Saravana Bhavan', cuisines: ['South Indian', 'Vegetarian'], rating: 4.5, reviewCount: 2341,
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=300&fit=crop',
    deliveryTime: 25, deliveryFee: 29, minimumOrder: 99, discount: 'FLAT 30% OFF', isOpen: true,
    distance: 1.2, tags: ['pure-veg', 'top-rated'], coordinates: { lat: 12.9352, lng: 77.6245, address: 'Koramangala' },
  },
  {
    id: 'r2', name: 'Beijing Bites', cuisines: ['Chinese', 'Asian'], rating: 4.3, reviewCount: 1876,
    imageUrl: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop',
    deliveryTime: 30, deliveryFee: 39, minimumOrder: 149, discount: 'UPTO 50% OFF', isOpen: true,
    distance: 2.1, tags: ['top-rated'], coordinates: { lat: 12.9378, lng: 77.6265, address: 'Koramangala' },
  },
  {
    id: 'r3', name: 'Pizza Express', cuisines: ['Italian', 'Pizza', 'Fast Food'], rating: 4.2, reviewCount: 1543,
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b23f4036de5f?w=400&h=300&fit=crop',
    deliveryTime: 35, deliveryFee: 49, minimumOrder: 199, isOpen: true,
    distance: 1.8, tags: [], coordinates: { lat: 12.9321, lng: 77.6212, address: 'Koramangala' },
  },
  {
    id: 'r4', name: 'Bowl Company', cuisines: ['Healthy', 'Salads', 'Bowls'], rating: 4.6, reviewCount: 987,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    deliveryTime: 20, deliveryFee: 29, minimumOrder: 129, discount: '20% OFF', isOpen: true,
    distance: 0.9, tags: ['pure-veg'], coordinates: { lat: 12.9389, lng: 77.6289, address: 'Koramangala' },
  },
  {
    id: 'r5', name: 'MTR 1924', cuisines: ['South Indian', 'North Indian', 'Vegetarian'], rating: 4.7, reviewCount: 3421,
    imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop',
    deliveryTime: 28, deliveryFee: 39, minimumOrder: 149, isOpen: true,
    distance: 2.5, tags: ['pure-veg', 'top-rated'], coordinates: { lat: 12.9312, lng: 77.6198, address: 'Koramangala' },
  },
  {
    id: 'r6', name: 'Burger King', cuisines: ['Burgers', 'Fast Food', 'American'], rating: 4.1, reviewCount: 2156,
    imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop',
    deliveryTime: 22, deliveryFee: 29, minimumOrder: 99, discount: 'BUY 1 GET 1', isOpen: true,
    distance: 1.5, tags: [], coordinates: { lat: 12.9367, lng: 77.6234, address: 'Koramangala' },
  },
  {
    id: 'r7', name: 'Anjappar Chettinad', cuisines: ['Chettinad', 'South Indian', 'Non-Veg'], rating: 4.4, reviewCount: 1678,
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop',
    deliveryTime: 32, deliveryFee: 49, minimumOrder: 199, isOpen: false,
    distance: 3.1, tags: ['top-rated'], coordinates: { lat: 12.9298, lng: 77.6187, address: 'Koramangala' },
  },
  {
    id: 'r8', name: 'Third Wave Coffee', cuisines: ['Cafe', 'Beverages', 'Desserts'], rating: 4.5, reviewCount: 1234,
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop',
    deliveryTime: 18, deliveryFee: 19, minimumOrder: 49, discount: 'FLAT 25% OFF', isOpen: true,
    distance: 0.7, tags: [], coordinates: { lat: 12.9401, lng: 77.6301, address: 'Koramangala' },
  },
];

const cuisines = [
  'South Indian', 'North Indian', 'Chinese', 'Italian', 'Mexican', 'Thai', 'Japanese',
  'Continental', 'Mediterranean', 'American', 'Fast Food', 'Healthy', 'Desserts',
  'Beverages', 'Bakery', 'Street Food', 'Biryani', 'Kebab', 'Seafood', 'Vegan'
];

const filters = [
  { id: 'pure-veg', label: 'Pure Veg', icon: Leaf },
  { id: 'top-rated', label: 'Rating 4.0+', icon: Star },
  { id: 'fast', label: 'Under 30 min', icon: Zap },
  { id: 'offers', label: 'Has Offers', icon: Tag },
  { id: 'open-now', label: 'Open Now', icon: Flame },
];

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'deliveryTime', label: 'Fastest Delivery' },
  { value: 'costLow', label: 'Cost: Low to High' },
  { value: 'costHigh', label: 'Cost: High to Low' },
];

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [filteredRestaurants, setFilteredRestaurants] = useState(mockRestaurants);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let result = mockRestaurants;

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.cuisines.some(c => c.toLowerCase().includes(q))
      );
    }

    if (selectedCuisines.length > 0) {
      result = result.filter(r => r.cuisines.some(c => selectedCuisines.includes(c)));
    }

    if (activeFilters.includes('pure-veg')) {
      result = result.filter(r => r.tags.includes('pure-veg'));
    }
    if (activeFilters.includes('top-rated')) {
      result = result.filter(r => r.rating >= 4.0);
    }
    if (activeFilters.includes('fast')) {
      result = result.filter(r => r.deliveryTime <= 30);
    }
    if (activeFilters.includes('offers')) {
      result = result.filter(r => r.discount);
    }
    if (activeFilters.includes('open-now')) {
      result = result.filter(r => r.isOpen);
    }

    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'deliveryTime':
        result.sort((a, b) => a.deliveryTime - b.deliveryTime);
        break;
      case 'costLow':
        result.sort((a, b) => a.deliveryFee - b.deliveryFee);
        break;
      case 'costHigh':
        result.sort((a, b) => b.deliveryFee - a.deliveryFee);
        break;
    }

    setFilteredRestaurants(result);
  }, [query, selectedCuisines, activeFilters, sortBy]);

  const toggleCuisine = (cuisine: string) => {
    setSelectedCuisines(prev => prev.includes(cuisine)
      ? prev.filter(c => c !== cuisine)
      : [...prev, cuisine]
    );
  };

  const toggleFilter = (filter: string) => {
    setActiveFilters(prev => prev.includes(filter)
      ? prev.filter(f => f !== filter)
      : [...prev, filter]
    );
  };

  const clearAllFilters = () => {
    setSelectedCuisines([]);
    setActiveFilters([]);
    setSortBy('relevance');
  };

  const hasActiveFilters = selectedCuisines.length > 0 || activeFilters.length > 0;

  return (
    <div className="container-page py-4">
      {/* Search Header */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Search restaurants, cuisines, dishes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-16 py-3.5 bg-surface-0 border border-border-light rounded-xl text-text-primary placeholder-text-tertiary focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-all duration-200 text-base"
            autoComplete="off"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-text-tertiary hover:text-text-primary transition-colors"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'btn-secondary gap-2 whitespace-nowrap',
            hasActiveFilters && 'border-brand-300 text-brand-600 bg-brand-50'
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">
              {selectedCuisines.length + activeFilters.length}
            </span>
          )}
        </button>

        <div className="flex-1 overflow-x-auto pb-2 -mx-4 px-4">
          <div className="flex gap-2 min-w-max">
            {cuisines.map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => toggleCuisine(cuisine)}
                className={cn('chip whitespace-nowrap', selectedCuisines.includes(cuisine) && 'chip-active')}
                aria-pressed={selectedCuisines.includes(cuisine)}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input w-auto py-2 px-3 text-sm hidden sm:block"
          aria-label="Sort by"
        >
          {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      {/* Filter Sheet (Mobile) */}
      {showFilters && (
        <div className="fixed inset-0 z-modal lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
          <div className="fixed bottom-0 left-0 right-0 bg-surface-0 rounded-t-2xl shadow-xl max-h-[80vh] overflow-y-auto animate-slide-up z-modal p-4 pb-8 safe-bottom">
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-4">Filters</h2>
              <button onClick={() => setShowFilters(false)} className="p-2 rounded-lg hover:bg-surface-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-text-primary mb-3">Cuisines</h3>
                <div className="flex flex-wrap gap-2">
                  {cuisines.map((cuisine) => (
                    <button
                      key={cuisine}
                      onClick={() => toggleCuisine(cuisine)}
                      className={cn('chip', selectedCuisines.includes(cuisine) && 'chip-active')}
                    >
                      {cuisine}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-text-primary mb-3">Filters</h3>
                <div className="space-y-2">
                  {filters.map((filter) => {
                    const Icon = filter.icon;
                    return (
                      <label key={filter.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-1 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={activeFilters.includes(filter.id)}
                          onChange={() => toggleFilter(filter.id)}
                          className="w-5 h-5 text-brand-500 border-border-medium rounded focus:ring-brand-100"
                        />
                        <Icon className="w-5 h-5 text-brand-500" />
                        <span className="text-text-primary">{filter.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" fullWidth onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="heading-3">{filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found</h2>
          {hasActiveFilters && (
            <Badge variant="primary" size="sm">Filtered</Badge>
          )}
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input w-auto py-2 px-3 text-sm sm:hidden"
          aria-label="Sort by"
        >
          {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="card py-16 text-center">
          <Search className="w-16 h-16 mx-auto text-text-tertiary mb-4" aria-hidden="true" />
          <h3 className="heading-4 mb-2">No restaurants found</h3>
          <p className="text-text-secondary mb-6">Try adjusting your search or filters</p>
          <Button variant="outline" onClick={clearAllFilters}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </div>
  );
}