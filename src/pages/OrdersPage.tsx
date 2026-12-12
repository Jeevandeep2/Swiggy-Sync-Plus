import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Truck, CalendarClock, Users, Star, RotateCcw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn, formatCurrency, formatRelativeTime } from '../utils/cn';
import { loadOrders } from '../data/orderStore';
import { getRestaurant } from '../data/restaurants';
import type { PlacedOrder } from '../types';

const statusStyle: Record<PlacedOrder['status'], { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'Confirmed', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  preparing: { label: 'Preparing', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  ready: { label: 'Ready', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  picked_up: { label: 'Picked Up', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  on_the_way: { label: 'On the Way', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  delivered: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-50 text-red-700 border-red-200' },
};

const typeIcon = {
  instant: Truck,
  scheduled: CalendarClock,
  group: Users,
  pooled: Users,
} as const;

export function OrdersPage() {
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setOrders(loadOrders());
  }, []);

  const liveOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status));
  const pastOrders = orders.filter((o) => ['delivered', 'cancelled'].includes(o.status));

  const OrderCard = ({ order, live }: { order: PlacedOrder; live: boolean }) => {
    const restaurant = getRestaurant(order.restaurantId);
    const TypeIcon = typeIcon[order.orderType ?? 'instant'];
    const st = statusStyle[order.status];

    return (
      <Card className={cn('p-4', live && 'border-orange-200 shadow-md')}>
        <div className="flex items-start gap-4">
          <img
            src={restaurant?.imageUrl ?? order.items[0]?.menuItem.imageUrl}
            alt={restaurant?.name ?? 'Restaurant'}
            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-slate-900 truncate">{restaurant?.name ?? 'Order'}</h3>
              <span className={cn('text-[10px] font-extrabold px-2 py-0.5 rounded-full border uppercase tracking-wide', st.cls)}>
                {st.label}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <TypeIcon className="w-3.5 h-3.5" />
              {order.orderType === 'scheduled'
                ? `Scheduled · ${order.scheduleLabel ?? 'later'}`
                : order.orderType === 'group'
                  ? `Meal Circle${order.groupCode ? ` · ${order.groupCode}` : ''}`
                  : order.orderType === 'pooled'
                    ? `Pooled delivery${order.poolCode ? ` · ${order.poolCode}` : ''}`
                    : formatRelativeTime(order.createdAt)}
            </p>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {order.items.map((i) => `${i.menuItem.name} ×${i.quantity}`).join(', ')}
            </p>

            <div className="flex items-center justify-between mt-3">
              <span className="font-extrabold text-slate-900">{formatCurrency(order.totalAmount)}</span>
              <div className="flex gap-2">
                {live ? (
                  <Button variant="primary" size="sm" className="bg-orange-500 hover:bg-orange-600 font-bold" onClick={() => navigate(`/tracking/${order.id}`)}>
                    <Truck className="w-3.5 h-3.5" /> Track
                  </Button>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" className="font-bold text-orange-600" onClick={() => navigate(`/restaurant/${order.restaurantId}`)}>
                      <RotateCcw className="w-3.5 h-3.5" /> Reorder
                    </Button>
                    <Button variant="outline" size="sm" className="font-bold" onClick={() => navigate(`/tracking/${order.id}`)}>
                      Details
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="container-page py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Your Orders</h1>
            <p className="text-sm text-slate-500">{orders.length} orders · live tracking on active ones</p>
          </div>
          <Link to="/">
            <Button variant="outline" size="sm" className="font-bold">Order again</Button>
          </Link>
        </div>

        {orders.length === 0 ? (
          <Card className="p-12 text-center">
            <Package className="w-14 h-14 mx-auto text-slate-300 mb-4" />
            <h3 className="font-extrabold text-slate-800 text-lg mb-1">No orders yet</h3>
            <p className="text-sm text-slate-500 mb-6">Place your first order and it will show up here with live tracking.</p>
            <Link to="/">
              <Button variant="primary" className="bg-orange-500 hover:bg-orange-600 font-extrabold">Browse Restaurants</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-8">
            {liveOrders.length > 0 && (
              <section>
                <h2 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500" />
                  </span>
                  Live Orders
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {liveOrders.map((o) => <OrderCard key={o.id} order={o} live />)}
                </div>
              </section>
            )}

            {pastOrders.length > 0 && (
              <section>
                <h2 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider mb-3">Past Orders</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {pastOrders.map((o) => <OrderCard key={o.id} order={o} live={false} />)}
                </div>
              </section>
            )}

            <section className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-orange-500 fill-orange-500" /> Rate past orders
              </h3>
              <p className="text-sm text-slate-500">Help Sync+ learn your tastes — ratings power your recommendations.</p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
