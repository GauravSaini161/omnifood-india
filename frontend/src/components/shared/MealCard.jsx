import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

export default function MealCard({ meal }) {
  const [added, setAdded] = useState(false);
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(meal, isAuthenticated());
    setAdded(true);
    toast.success(`${meal.name} added to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-glass rounded-2xl overflow-hidden hover:border-brand-500/30 hover:-translate-y-1 transition-all duration-300 group">
      <Link to={`/meals/${meal._id}`} className="block">
        <div className="h-44 flex items-center justify-center text-7xl group-hover:bg-brand-500/8 transition-all duration-300"
          style={{ background: 'var(--bg-secondary)' }}>
          <span className="group-hover:scale-110 transition-transform duration-300 inline-block">{meal.emoji}</span>
        </div>
      </Link>
      <div className="p-4">
        <div className="flex gap-2 mb-2 flex-wrap">
          {meal.isVegan && (
            <span className="inline-flex items-center gap-1 bg-brand-500/10 text-brand-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
              🌱 Vegan
            </span>
          )}
          {meal.isGlutenFree && (
            <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
              🌾 GF
            </span>
          )}
        </div>
        <div className="flex justify-between items-start gap-2 mb-1.5">
          <Link to={`/meals/${meal._id}`}
            className="font-display font-semibold hover:text-brand-400 transition-colors leading-tight text-sm"
            style={{ color: 'var(--text-primary)' }}>
            {meal.name}
          </Link>
          <span className="font-bold text-brand-400 whitespace-nowrap text-sm">{meal.price?.toLocaleString("en-IN")}</span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-2">{meal.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span>{meal.rating?.toFixed(1)}</span>
            <span className="text-slate-600">({meal.reviewCount})</span>
            {meal.calories && <span className="ml-1 text-slate-600">• {meal.calories} kcal</span>}
          </div>
          <button onClick={handleAdd}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              added ? 'bg-brand-500 text-white' : 'bg-brand-500/12 text-brand-400 hover:bg-brand-500 hover:text-white'
            }`}>
            {added ? <Check size={12} /> : <Plus size={12} />}
            {added ? 'Added!' : 'Add'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
