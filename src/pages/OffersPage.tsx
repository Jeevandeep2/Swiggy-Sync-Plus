import { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';

interface OfferCoupon {
  code: string;
  title: string;
  description: string;
  discount: string;
  minOrder: number;
  expiry: string;
  category: string;
}

const mockCoupons: OfferCoupon[] = [
  {
    code: 'WELCOME50',
    title: '50% OFF on First Order',
    description: 'Get 50% discount up to ₹100 on your first food delivery order on Sync+.',
    discount: '50% OFF',
    minOrder: 150,
    expiry: 'Valid till 31st Dec 2026',
    category: 'Welcome Deals'
  },
  {
    code: 'HDFCONE',
    title: 'Flat ₹150 Cashback with HDFC Bank',
    description: 'Use HDFC Credit/Debit card to get instant ₹150 cashback on orders above ₹499.',
    discount: '₹150 CASHBACK',
    minOrder: 499,
    expiry: 'Valid on weekends',
    category: 'Bank Offers'
  },
  {
    code: 'SYNCPLUS15',
    title: 'Schedule & Save Extra 15%',
    description: 'Pre-book your lunch or dinner slots 2 hours in advance to unlock 15% discount.',
    discount: '15% OFF',
    minOrder: 200,
    expiry: 'Always Active',
    category: 'Sync+ Specials'
  },
  {
    code: 'INSTA20',
    title: '20% OFF on Instamart Groceries',
    description: 'Save 20% on fresh fruits, dairy and munchies on orders delivered in 15 mins.',
    discount: '20% OFF',
    minOrder: 299,
    expiry: 'Valid today',
    category: 'Instamart Deals'
  }
];

export function OffersPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <div className="bg-gradient-to-r from-orange-600 via-rose-600 to-pink-600 text-white py-10 px-4">
        <div className="container-page max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-amber-300" /> Offers & Coupon Central
          </div>
          <h1 className="text-3xl sm:text-5xl font-black mb-2">Save Big on Every Meal & Grocery</h1>
          <p className="text-orange-100 text-sm max-w-xl mx-auto">
            Combine Swiggy ONE free delivery with bank vouchers and Sync+ schedule discounts.
          </p>
        </div>
      </div>

      <div className="container-page max-w-4xl py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockCoupons.map((coupon) => (
            <div key={coupon.code} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-start justify-between mb-3">
                <span className="bg-orange-100 text-orange-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {coupon.category}
                </span>
                <span className="text-xs font-bold text-slate-400">{coupon.expiry}</span>
              </div>

              <div>
                <h3 className="font-extrabold text-slate-900 text-lg mb-1">{coupon.title}</h3>
                <p className="text-xs text-slate-600 font-medium mb-4 leading-relaxed">{coupon.description}</p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Coupon Code</span>
                  <span className="font-black text-slate-900 text-sm tracking-wider">{coupon.code}</span>
                </div>

                <button
                  onClick={() => handleCopyCode(coupon.code)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                    copiedCode === coupon.code
                      ? 'bg-emerald-600 text-white'
                      : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm'
                  }`}
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> COPIED
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> COPY CODE
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
