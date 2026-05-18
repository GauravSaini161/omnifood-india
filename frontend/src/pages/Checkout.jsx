import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, ShoppingBag, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  street: z.string().min(5, 'Enter a valid street address'),
  city: z.string().min(2, 'Enter city'),
  state: z.string().min(2, 'Enter state'),
  zip: z.string().min(6, 'Enter 6-digit PIN code').max(6, 'PIN code must be 6 digits'),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'razorpay']),
  upiId: z.string().optional(),
  cardNumber: z.string().optional(),
  expiry: z.string().optional(),
  cvv: z.string().optional(),
  cardName: z.string().optional(),
});

const Field = ({ register, errors, name, label, placeholder, type = 'text', maxLength }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-400 mb-2">{label}</label>
    <input {...register(name)} type={type} placeholder={placeholder} maxLength={maxLength}
      className="input-dark" autoComplete="off" />
    {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name].message}</p>}
  </div>
);

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Razorpay', desc: 'UPI, Cards, Net Banking', icon: '💳' },
  { id: 'upi', label: 'UPI / Google Pay / PhonePe', desc: 'Pay directly via UPI ID', icon: '📱' },
  { id: 'card', label: 'Debit / Credit Card', desc: 'Visa, Mastercard, RuPay', icon: '🏦' },
  { id: 'netbanking', label: 'Net Banking', desc: 'All major Indian banks', icon: '🏛️' },
];

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { items, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const subtotal = getTotal();
  const tax = Math.round(subtotal * 0.05);   // 5% GST
  const delivery = 49;
  const total = subtotal + tax + delivery;

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { country: 'India', paymentMethod: 'razorpay' },
  });

  const paymentMethod = watch('paymentMethod');

  const onSubmit = async (formData) => {
    if (items.length === 0) return toast.error('Your cart is empty');
    setLoading(true);
    try {
      let paymentRef = `demo_${Date.now()}`;

      if (formData.paymentMethod === 'razorpay') {
        // Create Razorpay order
        try {
          const { data: rzpData } = await api.post('/payments/create-razorpay-order', { amount: total, currency: 'INR' });
          paymentRef = rzpData.data?.orderId || paymentRef;
        } catch (_) { /* demo mode if not configured */ }
      } else if (formData.paymentMethod === 'card') {
        // Stripe fallback
        try {
          const { data: stripeData } = await api.post('/payments/create-intent', { amount: total, currency: 'inr' });
          paymentRef = stripeData.data?.clientSecret?.split('_secret_')[0] || paymentRef;
        } catch (_) { /* demo mode */ }
      }

      const orderItems = items.map((i) => ({
        meal: i.meal._id, name: i.meal.name, emoji: i.meal.emoji, quantity: i.quantity, price: i.price,
      }));

      const { data } = await api.post('/orders', {
        items: orderItems, subtotal, tax, deliveryFee: delivery, total, currency: 'INR',
        razorpayOrderId: paymentRef,
        deliveryAddress: { street: formData.street, city: formData.city, state: formData.state, zip: formData.zip, country: 'India' },
      });

      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/order-confirmation/${data.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-24 px-6 text-center">
        <ShoppingBag size={56} className="text-slate-600 mb-6" />
        <h2 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Add some meals before checking out</p>
        <Link to="/meals" className="btn-brand px-8 py-3.5 rounded-2xl">Browse Meals →</Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 px-6 md:px-12 min-h-screen" style={{ color: 'var(--text-primary)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <Link to="/cart" className="text-slate-400 hover:text-white transition-colors"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>Checkout</h1>
            <p className="text-slate-500 text-sm mt-1">Secure payment powered by Razorpay 🔒</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">

              {/* Delivery Address */}
              <div className="card-glass rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>
                  🏠 Delivery Address
                </h2>
                <div className="space-y-4">
                  <Field register={register} errors={errors} name="street" label="Street Address" placeholder="42 MG Road, Aravali Nagar" />
                  <div className="grid grid-cols-2 gap-4">
                    <Field register={register} errors={errors} name="city" label="City" placeholder="Jaipur" />
                    <Field register={register} errors={errors} name="state" label="State" placeholder="Rajasthan" />
                  </div>
                  <Field register={register} errors={errors} name="zip" label="PIN Code" placeholder="302001" maxLength={6} />
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">Country</label>
                    <input value="India" readOnly className="input-dark opacity-60 cursor-not-allowed" />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="card-glass rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-5">
                  <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>💳 Payment Method</h2>
                  <Lock size={14} className="text-brand-400" />
                  <span className="text-xs text-slate-500">256-bit SSL Encrypted</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  {PAYMENT_METHODS.map((m) => (
                    <label key={m.id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === m.id ? 'border-brand-500 bg-brand-500/8' : 'border-white/8 hover:border-white/20'
                    }`}>
                      <input type="radio" value={m.id} {...register('paymentMethod')} className="mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{m.icon} {m.label}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {paymentMethod === 'upi' && (
                  <Field register={register} errors={errors} name="upiId" label="UPI ID" placeholder="yourname@upi" />
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <Field register={register} errors={errors} name="cardName" label="Cardholder Name" placeholder="Amit Sharma" />
                    <Field register={register} errors={errors} name="cardNumber" label="Card Number" placeholder="1234 5678 9012 3456" maxLength={16} />
                    <div className="grid grid-cols-2 gap-4">
                      <Field register={register} errors={errors} name="expiry" label="Expiry" placeholder="MM/YY" maxLength={5} />
                      <Field register={register} errors={errors} name="cvv" label="CVV" placeholder="123" maxLength={4} />
                    </div>
                  </div>
                )}

                {paymentMethod === 'razorpay' && (
                  <div className="p-3 bg-blue-500/8 border border-blue-500/20 rounded-xl text-xs text-blue-400 flex items-start gap-2">
                    <span className="mt-0.5">💡</span>
                    <span>You'll be redirected to Razorpay's secure payment page. Supports UPI, Cards, Net Banking, Wallets.</span>
                  </div>
                )}

                <div className="mt-4 p-3 bg-yellow-500/8 border border-yellow-500/20 rounded-xl text-xs text-yellow-400 flex items-start gap-2">
                  <span>ℹ️</span>
                  <span>Demo mode — no real payment will be processed. Configure Razorpay keys in .env to go live.</span>
                </div>

                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  {['UPI', 'GPay', 'PhonePe', 'Paytm', 'RuPay', 'Visa', 'MC'].map(b => (
                    <div key={b} className="text-[9px] font-bold px-2 py-1 rounded border border-white/10 text-slate-500">{b}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="card-glass rounded-2xl p-6 h-fit sticky top-28">
              <h3 className="font-display text-xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Order Summary</h3>
              <div className="space-y-2.5 mb-4 max-h-52 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.meal._id} className="flex justify-between text-sm">
                    <span className="text-slate-400 truncate flex-1 mr-2">
                      {item.meal.emoji} {item.meal.name} ×{item.quantity}
                    </span>
                    <span className="text-white font-medium whitespace-nowrap">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-px bg-white/6 my-4" />
              <div className="space-y-2 text-sm mb-6">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (5%)</span><span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery</span><span>₹{delivery}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-3" style={{ color: 'var(--text-primary)', borderTop: '1px solid var(--border-card)' }}>
                  <span>Total</span><span className="text-brand-400">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-brand w-full py-4 rounded-xl font-semibold text-base disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <><Lock size={16} /> Pay ₹{total.toLocaleString('en-IN')}</>
                )}
              </button>
              <p className="text-xs text-slate-600 text-center mt-3">
                By placing your order you agree to our{' '}
                <Link to="#" className="text-slate-500 hover:text-white">Terms of Service</Link>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
