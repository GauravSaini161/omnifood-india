import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const PLANS = [
  { name: 'Starter', desc: 'Perfect for trying us out', monthlyPrice: 2499, annualPrice: 2124, features: ['1 meal per day', 'Order 11am–9pm', 'Free delivery', 'Latest recipes'] },
  { name: 'Complete', desc: 'Our most popular plan', monthlyPrice: 4499, annualPrice: 3824, popular: true, features: ['2 meals per day', 'Order 24/7', 'Free delivery', 'Latest recipes', 'Free lassi per order'] },
  { name: 'Premium', desc: 'For the health obsessed', monthlyPrice: 6999, annualPrice: 5949, features: ['3 meals per day', 'Order 24/7', 'Free delivery', 'Latest recipes', 'Free lassi per order', 'Personal nutrition coach'] },
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);
  return (
    <div className="pt-28 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="section-tag">Pricing</p>
          <h1 className="section-title mb-3">Choose your plan</h1>
          <p className="text-slate-500">All plans include a 7-day free trial. Cancel anytime.</p>
          <p className="text-xs text-brand-400 mt-2">💳 Pay via UPI · Google Pay · PhonePe · Paytm · Card · Net Banking</p>
          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={() => setAnnual(false)} className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${!annual ? 'bg-white/8 text-white' : 'text-slate-500'}`}>Monthly</button>
            <button onClick={() => setAnnual(true)} className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all ${annual ? 'bg-white/8 text-white' : 'text-slate-500'}`}>
              Annual <span className="bg-brand-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Save 15%</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          {PLANS.map((plan) => (
            <div key={plan.name} className={`relative rounded-3xl p-8 border transition-all ${plan.popular ? 'border-brand-500 bg-brand-500/4 scale-[1.03]' : 'card-glass'}`}>
              {plan.popular && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">Most Popular</span>}
              <h3 className="font-display text-2xl font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-xs text-slate-500 mb-6">{plan.desc}</p>
              <div className="mb-6">
                <span className="font-display text-5xl font-bold text-white">₹{(annual ? plan.annualPrice : plan.monthlyPrice).toLocaleString('en-IN')}</span>
                <span className="text-sm text-slate-500"> /mo</span>
                {annual && <p className="text-xs text-brand-400 mt-1">Save ₹{((plan.monthlyPrice - plan.annualPrice) * 12).toLocaleString('en-IN')}/year</p>}
              </div>
              <Link to="/signup" className={`block w-full text-center py-3 rounded-xl text-sm font-semibold mb-6 transition-all ${plan.popular ? 'bg-brand-500 hover:bg-brand-600 text-white' : 'border border-white/12 text-slate-400 hover:text-white hover:border-white/25'}`}>
                Start eating well
              </Link>
              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-slate-400">
                    <Check size={14} className="text-brand-400 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="text-center">
          <p className="text-slate-400 mb-2">Questions? We're here to help.</p>
          <Link to="/contact" className="text-brand-400 hover:text-brand-300 font-medium">Contact us →</Link>
        </div>
      </div>
    </div>
  );
}
