import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Truck, Phone, MessageCircle, Star, Navigation, Package, CheckCircle, MapPin as MapPinIcon, Heart, Shield, Zap, ChevronDown } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { cn, formatCurrency, formatDistance, formatTime, formatRelativeTime } from '../utils/cn';
import { loadOrders } from '../data/orderStore';
import type { Order } from '../types';

const mockOrder: Order = {
  id: 'ORD-20241211-001',
  userId: 'user-1',
  restaurantId: 'r1',
  items: [
    { menuItem: { id: 'm1', restaurantId: 'r1', name: 'Masala Dosa', description: 'Crispy rice crepe with spiced potato filling', price: 120, imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&h=200&fit=crop', isVeg: true, isAvailable: true, category: 'Breakfast', tags: [] }, quantity: 2 },
    { menuItem: { id: 'm14', restaurantId: 'r1', name: 'Filter Coffee', description: 'Traditional South Indian filter coffee', price: 35, imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=300&h=200&fit=crop', isVeg: true, isAvailable: true, category: 'Beverages', tags: [] }, quantity: 1 },
  ],
  status: 'on_the_way',
  totalAmount: 275,
  deliveryFee: 29,
  discount: 82,
  deliveryAddress: { lat: 12.9352, lng: 77.6245, address: '123 MG Road, Koramangala, Bangalore', landmark: 'Near Forum Mall' },
  createdAt: new Date(Date.now() - 25 * 60000),
  estimatedDelivery: new Date(Date.now() + 12 * 60000),
  tracking: {
    orderId: 'ORD-20241211-001',
    rider: {
      id: 'rider-1',
      name: 'Rajesh Kumar',
      phone: '+91 98765 43210',
      rating: 4.8,
      vehicleType: 'bike',
      currentLocation: { lat: 12.9321, lng: 77.6212, timestamp: Date.now() },
    },
    status: 'on_the_way',
    route: [
      { lat: 12.9352, lng: 77.6245, timestamp: Date.now() - 25 * 60000 }, // Restaurant
      { lat: 12.9348, lng: 77.6241, timestamp: Date.now() - 20 * 60000 },
      { lat: 12.9342, lng: 77.6235, timestamp: Date.now() - 15 * 60000 },
      { lat: 12.9335, lng: 77.6228, timestamp: Date.now() - 10 * 60000 },
      { lat: 12.9328, lng: 77.6221, timestamp: Date.now() - 5 * 60000 },
      { lat: 12.9321, lng: 77.6212, timestamp: Date.now() }, // Current rider position
    ],
    currentPosition: { lat: 12.9321, lng: 77.6212, timestamp: Date.now() },
    estimatedArrival: new Date(Date.now() + 12 * 60000),
    distanceRemaining: 850,
  },
};

const statusSteps = [
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { id: 'preparing', label: 'Preparing', icon: Package },
  { id: 'ready', label: 'Ready for Pickup', icon: Truck },
  { id: 'picked_up', label: 'Picked Up', icon: Navigation },
  { id: 'on_the_way', label: 'On the Way', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle },
];

export function TrackingPage() {
  const { orderId } = useParams<{ orderId?: string }>();
  const [currentStep] = useState(4); // on_the_way
  const [showRiderDetails, setShowRiderDetails] = useState(false);
  const [mapStyle, setMapStyle] = useState<'2d' | '3d'>('2d');
  const [storedOrder, setStoredOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!orderId) {
      setStoredOrder(null);
      return;
    }
    const found = loadOrders().find((o) => o.id === orderId);
    setStoredOrder(found ?? null);
  }, [orderId]);

  const placed = storedOrder;
  const order: Order = placed
    ? {
        ...mockOrder,
        id: placed.id,
        restaurantId: placed.restaurantId,
        items: placed.items,
        totalAmount: placed.totalAmount,
        deliveryFee: placed.deliveryFee,
        discount: placed.discount,
        deliveryAddress: placed.deliveryAddress,
        createdAt: placed.createdAt,
        status: 'on_the_way',
        tracking: mockOrder.tracking
          ? {
              ...mockOrder.tracking,
              orderId: placed.id,
            }
          : undefined,
      }
    : mockOrder;
  const tracking = order.tracking!;
  const rider = tracking.rider!;

  // Progress calculation
  const progress = Math.min(100, ((currentStep + 1) / statusSteps.length) * 100);

  return (
    <div className="container-page py-4 pb-24 lg:pb-12">
      {/* Sync+ order-type banner */}
      {placed && placed.orderType && placed.orderType !== 'instant' && (
        <div className={cn(
          'mb-4 rounded-2xl p-3.5 border text-sm font-bold flex items-center gap-2',
          placed.orderType === 'scheduled' ? 'bg-purple-50 border-purple-200 text-purple-800'
            : placed.orderType === 'group' ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
            : 'bg-sky-50 border-sky-200 text-sky-800'
        )}>
          {placed.orderType === 'scheduled' && <>📅 Scheduled order — arriving {placed.scheduleLabel ?? 'at your slot'}. Kitchen prepped ahead, rider pre-assigned.</>}
          {placed.orderType === 'group' && <>👥 Meal Circle order{placed.groupCode ? ` (${placed.groupCode})` : ''} — one delivery, bills split {placed.items.length > 0 ? 'across participants' : ''}.</>}
          {placed.orderType === 'pooled' && <>🛵 Pooled delivery{placed.poolCode ? ` (${placed.poolCode})` : ''} — batching with neighbors, fee split & ETA protected.</>}
        </div>
      )}

      {/* Order Header */}
      <Card className="mb-6 overflow-hidden">
        <div className="p-4 bg-surface-1 border-b border-border-light flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-brand-500" />
            </div>
            <div>
              <p className="font-semibold text-text-primary">Order {order.id}</p>
              <p className="text-sm text-text-tertiary">Placed {formatRelativeTime(order.createdAt)}</p>
            </div>
          </div>
          <Badge variant={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'error' : 'primary'} size="md" dot>
            {order.status.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>

        {/* Progress Tracker */}
        <div className="px-4 py-4">
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-5 left-10 right-10 h-1 bg-surface-3" />
            <div className="absolute top-5 left-10 h-1 rounded-full" style={{ width: `${progress}%`, backgroundColor: 'var(--brand-500)' }} />

            {/* Steps */}
            <div className="flex items-start justify-between">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;

                return (
                  <div key={step.id} className="flex flex-col items-center relative z-10">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                      isCompleted ? 'bg-success text-white' :
                      isCurrent ? 'bg-brand-500 text-white ring-4 ring-brand-100' :
                      'bg-surface-0 border-2 border-surface-3 text-text-tertiary'
                    )}>
                      <Icon className={cn('w-5 h-5', isCompleted || isCurrent ? 'stroke-current' : '')} />
                    </div>
                    <span className={cn('text-xs font-medium mt-2 text-center w-24', isCurrent ? 'text-brand-500' : 'text-text-secondary')}>
                      {step.label}
                    </span>
                    {index < statusSteps.length - 1 && (
                      <div className="absolute top-5 left-[calc(50%+5px)] right-[calc(50%+5px)] h-1" style={{ backgroundColor: index < currentStep ? 'var(--success)' : 'var(--border-light)' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Map / Tracking View */}
        <div className="lg:col-span-7">
          <Card className="h-[500px] lg:h-[600px] overflow-hidden relative">
            {/* Map View Toggle */}
            <div className="absolute top-3 right-3 z-10 flex gap-1 bg-surface-0 rounded-lg p-1 shadow-lg">
              <button
                onClick={() => setMapStyle('2d')}
                className={cn('px-3 py-1.5 rounded text-sm font-medium transition-colors', mapStyle === '2d' ? 'bg-brand-500 text-white' : 'text-text-secondary hover:bg-surface-2')}
              >
                2D
              </button>
              <button
                onClick={() => setMapStyle('3d')}
                className={cn('px-3 py-1.5 rounded text-sm font-medium transition-colors', mapStyle === '3d' ? 'bg-brand-500 text-white' : 'text-text-secondary hover:bg-surface-2')}
              >
                3D
              </button>
            </div>

            {/* Map Canvas Placeholder */}
            <div className="w-full h-full relative bg-surface-2">
              {mapStyle === '2d' ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center p-8">
                    <MapPinIcon className="w-16 h-16 mx-auto text-text-tertiary mb-4" />
                    <h3 className="heading-4 text-text-secondary mb-2">Live Map View</h3>
                    <p className="text-text-tertiary">Interactive map with real-time rider tracking</p>
                    <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                      <div className="flex items-center gap-2 text-brand-500">
                        <div className="w-3 h-3 rounded-full bg-brand-500" />
                        <span>Restaurant</span>
                      </div>
                      <div className="flex items-center gap-2 text-success">
                        <div className="w-3 h-3 rounded-full bg-success" />
                        <span>Your Location</span>
                      </div>
                      <div className="flex items-center gap-2 text-warning">
                        <Truck className="w-4 h-4" />
                        <span>Rajesh (0.8 km away)</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-32 h-32 mx-auto mb-4 relative">
                      <div className="w-full h-full rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                        <Truck className="w-16 h-16 text-white" />
                      </div>
                      {/* 3D effect rings */}
                      <div className="absolute -inset-4 border-2 border-brand-500/20 rounded-2xl animate-pulse" />
                      <div className="absolute -inset-8 border-2 border-brand-500/10 rounded-2xl animate-pulse" style={{ animationDelay: '500ms' }} />
                    </div>
                    <h3 className="heading-4 text-text-secondary mb-2">3D Live Tracking</h3>
                    <p className="text-text-tertiary mb-4">Immersive view with real-time rider position, route, and ETA</p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="p-3 bg-surface-0 rounded-lg">
                        <div className="font-semibold text-brand-500">850 m</div>
                        <div className="text-text-tertiary">Distance</div>
                      </div>
                      <div className="p-3 bg-surface-0 rounded-lg">
                        <div className="font-semibold text-success">12 min</div>
                        <div className="text-text-tertiary">ETA</div>
                      </div>
                      <div className="p-3 bg-surface-0 rounded-lg">
                        <div className="font-semibold text-warning">25 km/h</div>
                        <div className="text-text-tertiary">Speed</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Restaurant Marker */}
              <div className="absolute top-20 left-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center ring-4 ring-surface-0 shadow-lg">
                  <MapPinIcon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-medium text-surface-0 mt-1 px-2 py-0.5 rounded bg-brand-500">Restaurant</span>
              </div>

              {/* Delivery Marker */}
              <div className="absolute bottom-20 right-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center ring-4 ring-surface-0 shadow-lg">
                  <MapPinIcon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-medium text-surface-0 mt-1 px-2 py-0.5 rounded bg-success">Delivery</span>
              </div>

              {/* Rider Position (animated) */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="relative">
                  <Truck className="w-10 h-10 text-warning filter drop-shadow-lg" style={{ transform: 'rotate(-45deg)' }} />
                  <div className="absolute -inset-2 border-2 border-warning/30 rounded-full animate-ping" />
                </div>
                <span className="text-xs font-medium text-surface-0 mt-1 px-2 py-0.5 rounded bg-warning text-brand-900">Rajesh</span>
              </div>

              {/* Route Line */}
              <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path
                  d="M 15 15 Q 30 25, 50 50 Q 70 75, 85 85"
                  stroke="var(--brand-500)"
                  strokeWidth="2"
                  strokeDasharray="8,4"
                  fill="none"
                  strokeLinecap="round"
                  className="opacity-60"
                />
              </svg>
            </div>

            {/* Bottom Info Bar */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-surface-0 to-surface-0/0">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-text-primary">{formatDistance(tracking.distanceRemaining)}</div>
                  <div className="text-xs text-text-tertiary">Remaining</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-success">{Math.round((tracking.estimatedArrival.getTime() - Date.now()) / 60000)} min</div>
                  <div className="text-xs text-text-tertiary">ETA</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-brand-500">{formatTime(tracking.estimatedArrival)}</div>
                  <div className="text-xs text-text-tertiary">Arrival</div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Order Details & Rider Info */}
        <div className="lg:col-span-5 space-y-4">
          {/* Rider Card */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="heading-4">Your Delivery Partner</h3>
              <button
                onClick={() => setShowRiderDetails(!showRiderDetails)}
                className="text-sm text-brand-500 hover:text-brand-600 font-medium"
              >
                {showRiderDetails ? 'Show Less' : 'Details'} <ChevronDown className={cn('w-4 h-4 inline', showRiderDetails && 'rotate-180')} />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <Avatar src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${rider.name}`} name={rider.name} size="lg" status="online" />
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-text-primary">{rider.name}</h4>
                <div className="flex items-center gap-3 mt-1 text-sm text-text-tertiary">
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-warning text-warning" />
                    {rider.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="w-4 h-4" />
                    {rider.vehicleType}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg hover:bg-surface-2 transition-colors" aria-label="Call rider">
                  <Phone className="w-5 h-5 text-brand-500" />
                </button>
                <button className="p-2 rounded-lg hover:bg-surface-2 transition-colors" aria-label="Message rider">
                  <MessageCircle className="w-5 h-5 text-brand-500" />
                </button>
              </div>
            </div>

            {showRiderDetails && (
              <div className="mt-4 pt-4 border-t border-border-light space-y-3 animate-slide-down">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-surface-1 rounded-lg">
                    <div className="text-xs text-text-tertiary">Phone</div>
                    <div className="font-medium text-text-primary">{rider.phone}</div>
                  </div>
                  <div className="p-3 bg-surface-1 rounded-lg">
                    <div className="text-xs text-text-tertiary">Vehicle</div>
                    <div className="font-medium text-text-primary capitalize">{rider.vehicleType}</div>
                  </div>
                  <div className="p-3 bg-surface-1 rounded-lg">
                    <div className="text-xs text-text-tertiary">Total Deliveries</div>
                    <div className="font-medium text-text-primary">1,247</div>
                  </div>
                  <div className="p-3 bg-surface-1 rounded-lg">
                    <div className="text-xs text-text-tertiary">On-time Rate</div>
                    <div className="font-medium text-text-primary">98%</div>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Order Items */}
          <Card className="p-4">
            <h3 className="heading-4 mb-4">Order Items</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-14 h-14 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-text-primary truncate">{item.menuItem.name}</h4>
                    <p className="text-sm text-text-tertiary">Qty: {item.quantity} × {formatCurrency(item.menuItem.price)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-text-primary">{formatCurrency(item.menuItem.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Order Summary */}
          <Card className="p-4 bg-surface-1">
            <h3 className="heading-4 mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Subtotal</span>
                <span className="font-medium text-text-primary">{formatCurrency(order.totalAmount - order.deliveryFee + order.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Delivery Fee</span>
                <span className="font-medium text-text-primary">{formatCurrency(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span className="font-medium">-₹{order.discount}</span>
              </div>
              <div className="divider" />
              <div className="flex justify-between text-lg font-semibold">
                <span className="text-text-primary">Total Paid</span>
                <span className="text-brand-500">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </Card>

          {/* Delivery Address */}
          <Card className="p-4">
            <h3 className="heading-4 mb-4 flex items-center gap-2">
              <MapPinIcon className="w-5 h-5 text-brand-500" />
              Delivery Address
            </h3>
            <p className="text-text-primary">{order.deliveryAddress.address}</p>
            {order.deliveryAddress.landmark && (
              <p className="text-sm text-text-tertiary mt-1">Landmark: {order.deliveryAddress.landmark}</p>
            )}
          </Card>

          {/* Help Actions */}
          <Card className="p-4">
            <h3 className="heading-4 mb-4">Need Help?</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" fullWidth size="sm" className="gap-2">
                <Shield className="w-4 h-4" />
                Support
              </Button>
              <Button variant="outline" fullWidth size="sm" className="gap-2">
                <Heart className="w-4 h-4" />
                Feedback
              </Button>
              <Button variant="outline" fullWidth size="sm" className="gap-2">
                <Zap className="w-4 h-4" />
                Cancel Order
              </Button>
              <Button variant="outline" fullWidth size="sm" className="gap-2">
                <MessageCircle className="w-4 h-4" />
                Chat
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom ETA Bar - Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-fixed bg-surface-0 border-t border-border-light safe-bottom p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
              <Truck className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="font-medium text-text-primary">Arriving in {Math.round((tracking.estimatedArrival.getTime() - Date.now()) / 60000)} min</p>
              <p className="text-sm text-text-tertiary">Rajesh is {formatDistance(tracking.distanceRemaining)} away</p>
            </div>
          </div>
          <Button variant="primary" size="sm">Track Live</Button>
        </div>
      </div>
    </div>
  );
}