import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const HERO_MEALS = [
  { emoji: '🧆', name: 'Paneer Tikka Bowl', cal: '420 kcal', tag: 'North Indian' },
  { emoji: '🫘', name: 'Rajma Brown Rice', cal: '480 kcal', tag: 'Vegan' },
  { emoji: '🍗', name: 'Tandoori Chicken', cal: '520 kcal', tag: 'High Protein' },
  { emoji: '🥗', name: 'Chickpea Salad', cal: '380 kcal', tag: 'Gluten-Free' },
];

const FEATURES = [
  { icon: '🤖', title: 'Smart Meal Personalisation', desc: 'Our system learns your dietary needs and taste preferences to curate the perfect Indian meal plan just for you.' },
  { icon: '🌿', title: '100% Fresh Ingredients', desc: 'Every meal is prepared with fresh ingredients sourced from local farms across India. Farm to fork, every day.' },
  { icon: '⚡', title: 'Fast Pan-India Delivery', desc: 'Meals delivered across Jaipur, Delhi, Mumbai, Bengaluru, Pune and more. Fresh, hot, guaranteed.' },
  { icon: '🔄', title: 'Flexible Subscriptions', desc: 'Pause, skip, or cancel anytime. No lock-in. Your plan, your rules.' },
  { icon: '👨‍🍳', title: 'Expert Indian Chefs', desc: 'Recipes crafted by seasoned Indian chefs. Authentic home-style nutrition at your doorstep.' },
  { icon: '📊', title: 'Nutrition Tracking', desc: 'Detailed macro and micronutrient data for every meal. Stay on top of your health goals effortlessly.' },
];

const STEPS = [
  { n: '01', title: 'Tell us what you like', desc: 'Take a 2-minute quiz about your preferences, allergies, and dietary goals.' },
  { n: '02', title: 'Approve your weekly plan', desc: 'We generate a personalised Indian meal plan. Swap meals with one click.' },
  { n: '03', title: 'Receive your meals', desc: 'Meals delivered daily, right to your door across India. Pause anytime.' },
];

const MEALS = [
  { emoji: '🧆', name: 'Paneer Tikka Bowl', price: '₹299', cal: '420 kcal', rating: '4.9', reviews: 148, tag: 'North Indian' },
  { emoji: '🫘', name: 'Rajma Brown Rice', price: '₹249', cal: '480 kcal', rating: '4.8', reviews: 95, tag: 'Vegan', vegan: true },
  { emoji: '🍚', name: 'Millet Khichdi', price: '₹219', cal: '360 kcal', rating: '4.7', reviews: 203, tag: 'Gluten-Free', vegan: true },
];

const PLANS = [
  {
    name: 'Starter', desc: 'Perfect for trying us out', monthlyPrice: 2499, annualPrice: 2124,
    cta: 'Start eating well',
    features: ['1 meal per day', 'Order between 11am and 9pm', 'Free delivery', 'Access to latest recipes'],
  },
  {
    name: 'Complete', desc: 'Most popular choice', monthlyPrice: 4499, annualPrice: 3824,
    popular: true, cta: 'Start eating well',
    features: ['2 meals per day', 'Order 24/7', 'Free delivery', 'Access to latest recipes', 'Free lassi with every order'],
  },
  {
    name: 'Premium', desc: 'For the health obsessed', monthlyPrice: 6999, annualPrice: 5949,
    cta: 'Start eating well',
    features: ['3 meals per day', 'Order 24/7', 'Free delivery', 'Access to latest recipes', 'Free lassi per order', 'Personal nutrition coaching'],
  },
];

const TESTIMONIALS = [
  { text: 'Fresh, healthy and delivered on time. Perfect for my busy work schedule.', name: 'Priya Sharma', city: 'Jaipur, Rajasthan', emoji: '👩‍💼', stars: 5 },
  { text: 'Excellent quality meals and very easy subscription process.', name: 'Rahul Verma', city: 'Delhi', emoji: '👨‍💻', stars: 5 },
  { text: 'A great startup with nutritious meals and responsive customer support.', name: 'Neha Gupta', city: 'Mumbai, Maharashtra', emoji: '👩‍🍳', stars: 4 },
];

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65 } } };
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

export default function Home() {
  const [annualBilling, setAnnualBilling] = useState(false);
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  return (
    <div style={{ color: 'var(--text-primary)' }}>
      {/* HERO */}
      <section className="min-h-screen flex items-center relative overflow-hidden px-6 md:px-12">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute w-[500px] h-[500px] rounded-full bg-brand-500/18 top-[10%] left-[10%] blur-[80px] animate-pulse" />
          <div className="absolute w-[400px] h-[400px] rounded-full bg-brand-600/12 bottom-[10%] right-[10%] blur-[80px] animate-pulse" style={{ animationDelay: '1.5s' }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto text-center pt-20 w-full">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/25 text-brand-400 rounded-full px-4 py-1.5 text-xs font-bold mb-7 tracking-wide uppercase">
              🇮🇳 Healthy Meals Delivered Across India
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.65 }}
            className="font-display text-5xl md:text-[5.5rem] font-bold leading-[1.05] tracking-tight mb-6"
            style={{ color: 'var(--text-primary)' }}>
            A healthy Indian meal<br />
            <span className="gradient-text">delivered to your door</span>,<br />
            every single day
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
            className="text-lg text-slate-400 max-w-[580px] mx-auto mb-10 leading-relaxed">
            The smart 365-days-per-year food subscription delivering authentic, nutritious Indian meals.
            Tailored to your personal tastes and dietary needs.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="flex gap-3 justify-center flex-wrap mb-14">
            <Link to="/meals" className="btn-brand text-base px-8 py-3.5 rounded-2xl">Start eating well →</Link>
            <Link to="/about" className="border border-white/15 text-slate-300 hover:border-white/35 hover:text-white px-8 py-3.5 rounded-2xl text-base font-medium transition-all">
              Learn more ↓
            </Link>
          </motion.div>

          {/* Social proof */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }}
            className="flex items-center justify-center gap-6 flex-wrap text-sm text-slate-500 mb-12">
            <div className="flex items-center gap-2">
              <div className="flex">
                {['😊','😄','🤩','😎','🥰'].map((e, i) => (
                  <div key={i} className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 border-2 border-[var(--bg-primary)] flex items-center justify-center text-sm"
                    style={{ marginLeft: i ? '-8px' : 0 }}>{e}</div>
                ))}
              </div>
              <span>50,000+ happy eaters across India!</span>
            </div>
            <div className="w-px h-6 bg-white/8" />
            <div className="flex items-center gap-1"><span className="text-yellow-400">★★★★★</span><span>4.9/5 rating</span></div>
            <div className="w-px h-6 bg-white/8" />
            <span className="flex items-center gap-1"><span className="text-brand-500">✓</span> UPI & Card accepted</span>
            <span className="flex items-center gap-1"><span className="text-brand-500">✓</span> Cancel anytime</span>
          </motion.div>

          {/* Hero meal cards */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {HERO_MEALS.map((m) => (
              <button key={m.name}
                className="card-glass rounded-2xl p-4 cursor-pointer hover:border-brand-500/40 hover:bg-brand-500/6 transition-all text-left"
                onClick={() => {
                  addItem({ _id: m.name, name: m.name, emoji: m.emoji, price: 299 }, false);
                  toast.success(`${m.name} added to cart!`);
                }}>
                <div className="text-4xl mb-2">{m.emoji}</div>
                <div className="text-xs font-semibold text-slate-200 mb-1 leading-tight">{m.name}</div>
                <div className="text-[10px] text-slate-500">{m.cal}</div>
                <span className="inline-block mt-2 bg-brand-500/15 text-brand-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{m.tag}</span>
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* STATS BAR */}
      <div className="bg-brand-600 py-12 px-6 md:px-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['50k+','Meals delivered'],['4.9★','Average rating'],['365','Days per year'],['7','Cities served']].map(([v, l]) => (
            <div key={l}>
              <div className="font-display text-4xl font-bold text-white">{v}</div>
              <div className="text-sm text-white/70 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section className="py-24 px-6 md:px-12" style={{ background: 'var(--bg-secondary)' }}>
        <div className="max-w-6xl mx-auto">
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14">
            <motion.p variants={fadeUp} className="section-tag">Why Omnifood India</motion.p>
            <motion.h2 variants={fadeUp} className="section-title">You need more than<br />just great food</motion.h2>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <motion.div key={f.title} variants={fadeUp}
                className="card-glass rounded-2xl p-7 hover:border-brand-500/25 hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 bg-brand-500/12 rounded-xl flex items-center justify-center text-xl mb-4">{f.icon}</div>
                <h3 className="font-display font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24 px-6 md:px-12" style={{ background: 'var(--bg-primary)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="section-tag">How it works</p>
            <h2 className="section-title">Your daily dose of health<br />in 3 simple steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-7 left-[calc(16.67%+28px)] right-[calc(16.67%+28px)] h-px bg-gradient-to-r from-brand-400 to-brand-600" />
            {STEPS.map((s, i) => (
              <motion.div key={s.n} variants={fadeUp} initial="hidden" whileInView="visible"
                viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="text-center">
                <div className="w-14 h-14 bg-brand-500 rounded-full flex items-center justify-center font-display font-bold mx-auto mb-5 relative z-10 shadow-[0_0_30px_rgba(34,197,94,.35)] text-white">
                  {s.n}
                </div>
                <h3 className="font-display text-xl font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE MEALS */}
      <section id="meals" className="py-24 px-6 md:px-12" style={{ background: 'var(--bg-secondary)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="section-tag">Sample meals</p>
            <h2 className="section-title">Omnifood India offers<br />fresh, authentic Indian meals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {MEALS.map((m) => (
              <motion.div key={m.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="card-glass rounded-2xl overflow-hidden hover:border-brand-500/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
                <div className="h-44 flex items-center justify-center text-7xl group-hover:bg-brand-500/8 transition-all"
                  style={{ background: 'var(--bg-primary)' }}>
                  <span className="group-hover:scale-110 transition-transform duration-300 inline-block">{m.emoji}</span>
                </div>
                <div className="p-4">
                  {m.vegan && <span className="inline-flex items-center gap-1 bg-brand-500/10 text-brand-400 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">🌱 Vegan</span>}
                  <div className="flex justify-between items-start mb-1.5">
                    <span className="font-display font-semibold" style={{ color: 'var(--text-primary)' }}>{m.name}</span>
                    <span className="font-bold text-brand-400">{m.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>⚡ {m.cal}</span>
                    <div className="flex items-center gap-1"><span className="text-yellow-400">★</span>{m.rating} ({m.reviews})</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/meals" className="btn-brand inline-flex items-center gap-2">See all meals →</Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 px-6 md:px-12" style={{ background: 'var(--bg-primary)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="section-tag">Pricing</p>
            <h2 className="section-title">Eating well without<br />breaking the bank</h2>
          </div>
          <div className="flex items-center justify-center gap-4 mb-12">
            <button onClick={() => setAnnualBilling(false)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${!annualBilling ? 'bg-white/8 text-white' : 'text-slate-500'}`}>
              Monthly
            </button>
            <button onClick={() => setAnnualBilling(true)}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all ${annualBilling ? 'bg-white/8 text-white' : 'text-slate-500'}`}>
              Annual <span className="bg-brand-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Save 15%</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PLANS.map((p) => (
              <div key={p.name}
                className={`relative rounded-3xl p-8 border transition-all ${p.popular ? 'border-brand-500 bg-brand-500/4 scale-[1.03]' : 'card-glass'}`}>
                {p.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">
                    Most Popular
                  </span>
                )}
                <h3 className="font-display text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{p.name}</h3>
                <p className="text-xs text-slate-500 mb-6">{p.desc}</p>
                <div className="mb-6">
                  <span className="font-display text-5xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    ₹{(annualBilling ? p.annualPrice : p.monthlyPrice).toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-slate-500">/month</span>
                </div>
                <Link to="/signup"
                  className={`w-full block text-center py-3 rounded-xl text-sm font-semibold mb-6 transition-all ${
                    p.popular ? 'bg-brand-500 hover:bg-brand-600 text-white' : 'border border-white/12 text-slate-400 hover:border-white/25 hover:text-white'
                  }`}>
                  {p.cta}
                </Link>
                <ul className="space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-400">
                      <span className="text-brand-400 font-bold flex-shrink-0">✓</span>{f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 px-6 md:px-12" style={{ background: 'var(--bg-secondary)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="section-tag">Testimonials</p>
            <h2 className="section-title">What our customers say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="card-glass rounded-2xl p-6 hover:border-brand-500/20 hover:-translate-y-1 transition-all">
                <div className="flex gap-0.5 text-yellow-400 mb-4 text-sm">{'★'.repeat(t.stars)}{'☆'.repeat(5-t.stars)}</div>
                <p className="text-sm text-slate-400 leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center text-xl">{t.emoji}</div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t.name}</p>
                    <p className="text-xs text-slate-500">{t.city}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 md:px-12" style={{ background: 'var(--bg-primary)' }}>
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-brand-600 to-brand-500 rounded-[2rem] p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,.12),transparent_60%)]" />
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-3 relative">Get your first meal free! 🇮🇳</h2>
          <p className="text-white/80 text-lg mb-10 relative">Healthy, tasty, and hassle-free. Start your subscription today.</p>
          <div className="flex gap-3 justify-center flex-wrap relative">
            <Link to="/signup" className="bg-white text-green-800 font-bold px-8 py-3.5 rounded-2xl text-base hover:bg-white/90 hover:-translate-y-0.5 transition-all">
              Start eating well →
            </Link>
            <Link to="/meals" className="border-2 border-white/40 text-white font-semibold px-8 py-3.5 rounded-2xl text-base hover:border-white/70 transition-all">
              See our meals
            </Link>
          </div>
          <p className="text-white/50 text-xs mt-5 relative">Pay via UPI, Google Pay, PhonePe, Paytm, or Card. Cancel anytime.</p>
        </div>
      </section>
    </div>
  );
}
