import { useState } from 'react';
import { Search, Plus, Minus, Zap, ShieldCheck, ChevronRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { instamartProducts } from '../data/restaurants';

interface InstamartProduct {
  id: string;
  name: string;
  unit: string;
  price: number;
  originalPrice?: number;
  discount?: string;
  deliveryTime: string;
  imageUrl: string;
  category: string;
}

// derive display fields from the central MenuItem pipeline
const mockProducts: InstamartProduct[] = instamartProducts.map((p) => {
  const unit = p.description;
  const pct = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
  return {
    id: p.id,
    name: p.name,
    unit,
    price: p.price,
    originalPrice: p.originalPrice,
    discount: pct > 0 ? `${pct}% OFF` : undefined,
    deliveryTime: p.id === 'im-4' || p.id === 'im-8' ? '8 mins' : p.id === 'im-5' ? '15 mins' : '10 mins',
    imageUrl: p.imageUrl,
    category: p.category,
  };
});

const instamartCategories = [
  { id: 'fresh', name: 'Fresh Vegetables & Fruits', icon: '🥦', bg: 'bg-green-50 text-green-700' },
  { id: 'dairy', name: 'Dairy, Bread & Eggs', icon: '🥛', bg: 'bg-blue-50 text-blue-700' },
  { id: 'munchies', name: 'Snacks & Drinks', icon: '🍿', bg: 'bg-orange-50 text-orange-700' },
  { id: 'instant', name: 'Instant & Frozen', icon: '🍜', bg: 'bg-purple-50 text-purple-700' },
  { id: 'midnight', name: 'Midnight Craving Store', icon: '🌙', bg: 'bg-indigo-50 text-indigo-700' },
  { id: 'beauty', name: 'Beauty & Wellness', icon: '💄', bg: 'bg-pink-50 text-pink-700' },
  { id: 'household', name: 'Household & Cleaning', icon: '🧹', bg: 'bg-teal-50 text-teal-700' },
  { id: 'baby', name: 'Baby Care & Toys', icon: '👶', bg: 'bg-amber-50 text-amber-700' }
];


export function InstamartPage() {
  const { state: cartState, addItem, removeItem, updateQuantity } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = mockProducts.filter((product) => {
    const matchesCat = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesQuery = !searchQuery || product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const getProductQty = (productId: string) => {
    const found = cartState.items.find((item) => item.menuItem.id === productId);
    return found ? found.quantity : 0;
  };

  const handleAddProduct = (product: InstamartProduct) => {
    addItem({
      id: product.id,
      restaurantId: 'instamart-store',
      name: product.name,
      description: product.unit,
      price: product.price,
      imageUrl: product.imageUrl,
      isVeg: true,
      isAvailable: true,
      category: product.category,
      tags: ['instamart', 'grocery']
    }, 'instamart-store');
  };

  const handleRemove = (productId: string) => {
    const index = cartState.items.findIndex(i => i.menuItem.id === productId);
    if (index >= 0) removeItem(index);
  };

  const handleUpdate = (productId: string, qty: number) => {
    const index = cartState.items.findIndex(i => i.menuItem.id === productId);
    if (index >= 0) updateQuantity(index, qty);
  };

  return (
    <div className="bg-surface-1 min-h-screen pb-12">
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white pt-6 pb-10 px-4">
        <div className="container-page">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight flex items-center gap-1.5">
                  <Zap className="w-6 h-6 text-yellow-300 fill-yellow-300" />
                  instamart
                </span>
                <span className="bg-yellow-400 text-slate-900 font-bold text-xs px-2 py-0.5 rounded-full uppercase tracking-wider">
                  10-15 Mins
                </span>
              </div>
              <p className="text-blue-100 text-sm mt-1">Superfast delivery to Koramangala 5th Block</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 border border-white/20">
                <ShieldCheck className="w-4 h-4 text-green-300" />
                <span>100% Quality Assurance</span>
              </div>
              <div className="bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 border border-white/20">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Midnight Delivery Active</span>
              </div>
            </div>
          </div>

          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for 'Mangoes', 'Milk', 'Snacks' or 'Ice Creams'..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder-gray-400 font-medium shadow-lg focus:outline-none focus:ring-4 focus:ring-yellow-300/50 transition-all text-base"
            />
          </div>
        </div>
      </div>

      <div className="container-page -mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-5 shadow-md flex justify-between items-center relative overflow-hidden">
            <div className="z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-100">Mango Mania</span>
              <h3 className="font-bold text-xl mt-0.5">Fresh Alphonso</h3>
              <p className="text-xs text-amber-100 mt-1">Up to 30% Off on Fresh Fruits</p>
              <button className="mt-3 bg-white text-orange-600 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-amber-50 transition-colors">
                SHOP NOW
              </button>
            </div>
            <span className="text-6xl opacity-30 absolute right-2 bottom-1">🥭</span>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl p-5 shadow-md flex justify-between items-center relative overflow-hidden">
            <div className="z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-100">Cheese & Dairy Fest</span>
              <h3 className="font-bold text-xl mt-0.5">Hot Sips & Dairy</h3>
              <p className="text-xs text-blue-100 mt-1">Milk, Butter, Cheese & Cold Cuts</p>
              <button className="mt-3 bg-white text-blue-700 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-50 transition-colors">
                SHOP NOW
              </button>
            </div>
            <span className="text-6xl opacity-30 absolute right-2 bottom-1">🧀</span>
          </div>

          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl p-5 shadow-md flex justify-between items-center relative overflow-hidden">
            <div className="z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-100">Midnight Munchies</span>
              <h3 className="font-bold text-xl mt-0.5">Craving Store</h3>
              <p className="text-xs text-purple-100 mt-1">Chocolates, Chips & Ice Creams</p>
              <button className="mt-3 bg-white text-pink-600 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-pink-50 transition-colors">
                EXPLORE
              </button>
            </div>
            <span className="text-6xl opacity-30 absolute right-2 bottom-1">🍿</span>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-slate-800">Shop by Category</h2>
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {instamartCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? 'all' : cat.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 shadow-sm ring-2 ring-indigo-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <span className="text-3xl mb-1.5">{cat.icon}</span>
                  <span className="text-xs font-semibold text-slate-700 leading-tight">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-slate-800">
              {selectedCategory === 'all' ? 'Trending Products' : instamartCategories.find(c => c.id === selectedCategory)?.name}
            </h2>
            <span className="text-xs font-semibold text-slate-500">{filteredProducts.length} Products</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const qty = getProductQty(product.id);
              return (
                <div key={product.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col justify-between hover:shadow-md transition-shadow relative">
                  {product.discount && (
                    <span className="absolute top-2 left-2 bg-blue-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider z-10">
                      {product.discount}
                    </span>
                  )}

                  <div className="relative mb-3 flex items-center justify-center h-36 bg-slate-50 rounded-xl overflow-hidden group">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-1.5 left-1.5 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-700 flex items-center gap-1 shadow-sm">
                      <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                      {product.deliveryTime}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 font-medium block mb-0.5">{product.unit}</span>
                    <h4 className="font-bold text-sm text-slate-800 line-clamp-2 min-h-[40px] leading-snug">
                      {product.name}
                    </h4>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                      <div>
                        <div className="font-extrabold text-slate-900 text-base">₹{product.price}</div>
                        {product.originalPrice && (
                          <div className="text-xs text-slate-400 line-through">₹{product.originalPrice}</div>
                        )}
                      </div>

                      {qty === 0 ? (
                        <button
                          onClick={() => handleAddProduct(product)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-xs px-4 py-2 rounded-xl border border-emerald-300 flex items-center gap-1 transition-colors shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" /> ADD
                        </button>
                      ) : (
                        <div className="flex items-center bg-emerald-600 text-white rounded-xl shadow-sm overflow-hidden font-bold text-xs">
                          <button
                            onClick={() => handleRemove(product.id)}
                            className="px-2.5 py-1.5 hover:bg-emerald-700 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2">{qty}</span>
                          <button
                            onClick={() => handleUpdate(product.id, qty + 1)}
                            className="px-2.5 py-1.5 hover:bg-emerald-700 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
