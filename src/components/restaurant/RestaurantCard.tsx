import { Link } from 'react-router-dom';
import { Star, Truck, Clock, Tag } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatCurrency, formatDistance, formatDuration } from '../../utils/cn';
import type { Restaurant } from '../../types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  variant?: 'default' | 'compact' | 'featured';
}

export function RestaurantCard({ restaurant, variant = 'default' }: RestaurantCardProps) {

  if (variant === 'compact') {
    return (
      <Link to={`/restaurant/${restaurant.id}`} className="group flex gap-3 p-2 rounded-xl hover:bg-surface-1 transition-colors tap-highlight-none">
        <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-surface-2 relative">
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {!restaurant.isOpen && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="neutral" size="sm" className="bg-black/70 text-white">Closed</Badge>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <h3 className="font-medium text-text-primary truncate group-hover:text-brand-500 transition-colors">{restaurant.name}</h3>
            <p className="text-xs text-text-tertiary truncate mt-0.5">{restaurant.cuisines.join(', ')}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-tertiary mt-1">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-current text-warning" />
              {restaurant.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(restaurant.deliveryTime)}
            </span>
            <span className="flex items-center gap-1">
              <Truck className="w-3 h-3" />
              {formatDistance(restaurant.distance * 1000)}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link to={`/restaurant/${restaurant.id}`} className="group card-interactive relative overflow-hidden tap-highlight-none">
        <div className="relative h-48">
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          {!restaurant.isOpen && (
            <div className="absolute top-3 left-3">
              <Badge variant="error" size="sm">Closed</Badge>
            </div>
          )}
          <div className="absolute top-3 right-3 flex gap-1">
            {restaurant.discount && (
              <Badge variant="primary" size="sm">{restaurant.discount}</Badge>
            )}
            {restaurant.tags.includes('pure-veg') && (
              <Badge variant="success" size="sm" dot>Pure Veg</Badge>
            )}
            {restaurant.tags.includes('top-rated') && (
              <Badge variant="warning" size="sm" dot>Top Rated</Badge>
            )}
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-text-primary truncate group-hover:text-brand-500 transition-colors">{restaurant.name}</h3>
              <p className="text-sm text-text-secondary truncate mt-0.5">{restaurant.cuisines.join(', ')}</p>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded-full">
              <Star className="w-4 h-4 fill-current" />
              {restaurant.rating.toFixed(1)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-text-tertiary">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(restaurant.deliveryTime)}
            </span>
            <span className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" />
              {formatDistance(restaurant.distance * 1000)}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              ₹{restaurant.minimumOrder} min order
            </span>
          </div>
          {restaurant.discount && (
            <div className="mt-3 p-2 bg-brand-50 rounded-lg flex items-center gap-2">
              <Tag className="w-4 h-4 text-brand-500" />
              <span className="text-sm font-medium text-brand-700">{restaurant.discount} off</span>
            </div>
          )}
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link to={`/restaurant/${restaurant.id}`} className="card-interactive tap-highlight-none group">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-1 justify-between">
          <div className="flex gap-1">
            {restaurant.discount && (
              <Badge variant="primary" size="sm">{restaurant.discount}</Badge>
            )}
            {restaurant.tags.includes('pure-veg') && (
              <Badge variant="success" size="sm" dot>Pure Veg</Badge>
            )}
            {restaurant.tags.includes('top-rated') && (
              <Badge variant="warning" size="sm" dot>Top Rated</Badge>
            )}
          </div>
          {!restaurant.isOpen && (
            <Badge variant="error" size="sm">Closed</Badge>
          )}
        </div>
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary truncate group-hover:text-brand-500 transition-colors">{restaurant.name}</h3>
            <p className="text-sm text-text-secondary truncate mt-0.5">{restaurant.cuisines.join(', ')}</p>
          </div>
          <div className="flex items-center gap-1 bg-surface-1 px-2 py-1 rounded-full">
            <Star className="w-4 h-4 fill-warning text-warning" />
            <span className="font-medium text-text-primary">{restaurant.rating.toFixed(1)}</span>
            <span className="text-xs text-text-tertiary">({restaurant.reviewCount})</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-text-tertiary">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatDuration(restaurant.deliveryTime)}
          </span>
          <span className="flex items-center gap-1">
            <Truck className="w-3.5 h-3.5" />
            {formatDistance(restaurant.distance * 1000)}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {formatCurrency(restaurant.deliveryFee)} delivery
          </span>
        </div>
        {restaurant.discount && (
          <div className="mt-2 p-2 bg-brand-50 rounded-lg flex items-center gap-2">
            <Tag className="w-4 h-4 text-brand-500" />
            <span className="text-sm font-medium text-brand-700">{restaurant.discount} off</span>
            <span className="text-xs text-brand-600">Min ₹{restaurant.minimumOrder}</span>
          </div>
        )}
      </div>
    </Link>
  );
}