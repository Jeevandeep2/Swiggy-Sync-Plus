import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPin, CreditCard, RefreshCw, Wallet, Ticket,
  Award, FileText, Train, Building2, GraduationCap, Heart, Gift,
  ChevronRight, Sparkles, Phone, HelpCircle, LogOut, ArrowLeft, Clock, Users, Truck
} from 'lucide-react';

export function ProfilePage() {
  const { state: authState, logout } = useAuth();
  const navigate = useNavigate();
  const user = authState.user;

  return (
    <div className="bg-slate-100 min-h-screen pb-20">
      {/* Red/Orange Header matching Image 15 */}
      <div className="bg-gradient-to-r from-orange-600 via-rose-600 to-pink-600 text-white pt-6 pb-12 px-4 shadow-md">
        <div className="container-page max-w-2xl">
          <div className="flex items-center justify-between mb-4">
            <Link to="/" className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
              <ArrowLeft className="w-5 h-5 text-white" />
            </Link>
            <div className="flex items-center gap-3">
              <Link to="/help" className="bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1 border border-white/20">
                <HelpCircle className="w-3.5 h-3.5" /> Help
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white text-orange-600 font-black text-2xl flex items-center justify-center shadow-lg border-2 border-white/40">
              {user?.name ? user.name[0] : 'J'}
            </div>
            <div>
              <h1 className="text-2xl font-black text-white leading-tight">{user?.name || 'Jeevandeep'}</h1>
              <p className="text-orange-100 text-xs font-medium mt-0.5 flex items-center gap-1">
                <Phone className="w-3 h-3" /> +91 - {user?.phone || '7892143910'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page max-w-2xl -mt-6">
        {/* Swiggy ONE Active Card matching Image 15 */}
        <div className="bg-white rounded-3xl p-5 shadow-lg border border-slate-200/80 mb-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-black text-xl text-orange-600 tracking-tight">one</span>
              <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
                ACTIVE
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base mb-1">
            Unlimited free deliveries, extra discounts & more!
          </h3>
          <p className="text-xs text-slate-500 font-medium">Explore all Swiggy One benefits and savings history</p>
        </div>

        {/* 4 Quick Action Tiles matching Image 15 */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 mx-auto mb-2 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight block">Saved Address</span>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 mx-auto mb-2 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight block">Payment Modes</span>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 mx-auto mb-2 flex items-center justify-center">
              <RefreshCw className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight block">My Refunds</span>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 mx-auto mb-2 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800 leading-tight block">Swiggy Money</span>
          </div>
        </div>

        {/* Sync+ Special Features Section */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-4 text-white shadow-md mb-6">
          <h3 className="font-extrabold text-sm uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-yellow-200" /> Sync+ Exclusives
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/schedule" className="bg-white/15 backdrop-blur-md rounded-2xl p-3 hover:bg-white/25 transition-colors">
              <div className="font-bold text-xs flex items-center gap-1.5 mb-0.5">
                <Clock className="w-4 h-4 text-yellow-300" /> Schedule & Save
              </div>
              <span className="text-[10px] text-orange-100">Pre-book meals up to 15% OFF</span>
            </Link>

            <Link to="/group-order" className="bg-white/15 backdrop-blur-md rounded-2xl p-3 hover:bg-white/25 transition-colors">
              <div className="font-bold text-xs flex items-center gap-1.5 mb-0.5">
                <Users className="w-4 h-4 text-yellow-300" /> Meal Circle
              </div>
              <span className="text-[10px] text-orange-100">Split bills with friends</span>
            </Link>

            <Link to="/meal-planner" className="bg-white/15 backdrop-blur-md rounded-2xl p-3 hover:bg-white/25 transition-colors">
              <div className="font-bold text-xs flex items-center gap-1.5 mb-0.5">
                <Sparkles className="w-4 h-4 text-yellow-300" /> AI Meal Planner
              </div>
              <span className="text-[10px] text-orange-100">Smart calorie & macro goals</span>
            </Link>

            <Link to="/tracking" className="bg-white/15 backdrop-blur-md rounded-2xl p-3 hover:bg-white/25 transition-colors">
              <div className="font-bold text-xs flex items-center gap-1.5 mb-0.5">
                <Truck className="w-4 h-4 text-yellow-300" /> 3D Live Track
              </div>
              <span className="text-[10px] text-orange-100">Real-time rider map</span>
            </Link>
          </div>
        </div>

        {/* Full List Items matching Image 15 */}
        <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm mb-6">
          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Swiggy HDFC Bank Credit Card</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Ticket className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">My Vouchers</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Partner Rewards</span>
              <span className="bg-orange-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded uppercase">NEW</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Account Statements</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Train className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Order Food on Train</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Corporate Rewards</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Student Rewards</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">E-Gift Cards</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-bold text-slate-800">Favourites</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full bg-white hover:bg-rose-50 text-rose-600 font-extrabold p-4 rounded-2xl border border-rose-200 flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <LogOut className="w-5 h-5" /> Logout Account
        </button>
      </div>
    </div>
  );
}
