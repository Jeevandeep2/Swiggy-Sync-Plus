import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User, Star, Shield, LogOut, MapPin, ChevronDown, Clock, Sparkles,
  Users, ShoppingBag, Utensils, Zap, Ticket, Tag, Truck, Package
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

export function Header() {
  const { getItemCount } = useCart();
  const { state: authState, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const locationMenuRef = useRef<HTMLDivElement>(null);

  const itemCount = getItemCount();

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (locationMenuRef.current && !locationMenuRef.current.contains(event.target as Node)) {
        setShowLocationMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const defaultAddress = authState.user?.addresses.find(a => a.isDefault) || authState.user?.addresses[0];

  const serviceTabs = [
    { id: 'food', label: 'Food Delivery', path: '/', icon: Utensils, color: 'text-orange-500' },
    { id: 'instamart', label: 'Instamart', path: '/instamart', icon: Zap, color: 'text-emerald-500', badge: '10 Mins' },
    { id: 'dineout', label: 'Dineout', path: '/dineout', icon: Utensils, color: 'text-rose-500', badge: 'Up to 30% Off' },
    { id: 'scenes', label: 'Scenes & Events', path: '/scenes', icon: Ticket, color: 'text-purple-500', badge: 'NEW' },
    { id: 'group-order', label: 'Friends Meal Circle', path: '/group-order', icon: Users, color: 'text-indigo-500' },
    { id: 'planner', label: 'AI Meal Planner', path: '/meal-planner', icon: Sparkles, color: 'text-indigo-500' }
  ];

  return (
    <header className="sticky top-0 z-sticky bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm safe-top">
      {/* Top Main Navigation Bar */}
      <div className="container-page py-2.5">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Location */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
                S+
              </div>
              <div className="hidden sm:block">
                <span className="font-extrabold text-xl text-slate-900 tracking-tight leading-none block">
                  Swiggy <span className="text-orange-500">Sync+</span>
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Food • Grocery • Dining</span>
              </div>
            </Link>

            {/* Location Selector (Matching Swiggy Header in Image 7 & 8) */}
            <div className="relative" ref={locationMenuRef}>
              <button
                onClick={() => setShowLocationMenu(!showLocationMenu)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors text-left"
                aria-expanded={showLocationMenu}
              >
                <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <div className="max-w-[150px] sm:max-w-[200px]">
                  <div className="text-xs font-bold text-slate-800 truncate flex items-center gap-1">
                    {defaultAddress?.label || 'Other'}
                    <ChevronDown className={cn('w-3 h-3 text-slate-400 transition-transform', showLocationMenu && 'rotate-180')} />
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{defaultAddress?.address || 'Setup your precise location'}</div>
                </div>
              </button>

              {showLocationMenu && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-dropdown animate-scale-in">
                  <div className="px-2 py-1 mb-2">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Your Saved Delivery Addresses</p>
                  </div>
                  {authState.user?.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      className={cn(
                        'w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-colors mb-1',
                        addr.isDefault ? 'bg-orange-50 border border-orange-200' : 'hover:bg-slate-50'
                      )}
                    >
                      <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800">{addr.label}</p>
                        <p className="text-[10px] text-slate-500 truncate">{addr.address}</p>
                      </div>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded">Default</span>
                      )}
                    </button>
                  ))}
                  <button className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-orange-600 hover:bg-orange-50 font-bold text-xs mt-2 border border-dashed border-orange-300">
                    + Add New Address
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Header Navigation Items */}
          <div className="flex items-center gap-2 sm:gap-6">
            <Link to="/offers" className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-orange-500 transition-colors">
              <Tag className="w-4 h-4 text-orange-500" />
              <span>Offers</span>
            </Link>

            <Link to="/help" className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-orange-500 transition-colors">
              <Shield className="w-4 h-4 text-slate-400" />
              <span>Help</span>
            </Link>

            {/* Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-amber-400 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                  {authState.user?.name ? authState.user.name[0] : 'J'}
                </div>
                <span className="hidden sm:inline-block text-xs font-bold text-slate-800">
                  {authState.user?.name || 'Account'}
                </span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-dropdown animate-scale-in">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <p className="font-extrabold text-sm text-slate-900">{authState.user?.name}</p>
                    <p className="text-xs text-slate-500">{authState.user?.email}</p>
                    <div className="mt-2 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                      <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" /> Swiggy ONE Active
                    </div>
                  </div>

                  <div className="p-2 divide-y divide-slate-100">
                    <div className="py-1">
                      <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <User className="w-4 h-4 text-slate-400" /> My Profile
                      </Link>
                      <Link to="/orders" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <Package className="w-4 h-4 text-slate-400" /> My Orders
                      </Link>
                      <Link to="/schedule" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <Clock className="w-4 h-4 text-orange-500" /> Schedule & Save
                      </Link>
                      <Link to="/group-order" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <Users className="w-4 h-4 text-blue-500" /> Meal Circle
                      </Link>
                      <Link to="/meal-planner" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <Sparkles className="w-4 h-4 text-purple-500" /> AI Meal Planner
                      </Link>
                      <Link to="/tracking" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl">
                        <Truck className="w-4 h-4 text-emerald-500" /> Live Tracking
                      </Link>
                    </div>

                    <div className="pt-1">
                      <button onClick={() => { logout(); setShowUserMenu(false); navigate('/login'); }} className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link to="/cart" className="relative bg-slate-900 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-md hover:bg-slate-800 transition-colors">
              <ShoppingBag className="w-4 h-4 text-orange-400" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 && (
                <span className="bg-orange-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Service Switcher Tabs Row (Desktop & Tablet) */}
      <div className="border-t border-slate-100 bg-slate-50/50">
        <div className="container-page flex items-center gap-2 overflow-x-auto py-1.5">
          {serviceTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.path;
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all',
                  isActive
                    ? 'bg-white shadow-sm border border-slate-200 text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5', tab.color)} />
                {tab.label}
                {tab.badge && (
                  <span className="bg-orange-100 text-orange-700 text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                    {tab.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
