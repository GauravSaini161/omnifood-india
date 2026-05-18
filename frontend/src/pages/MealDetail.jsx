import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Leaf, Zap } from 'lucide-react';
import api from '../services/api';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

export default function MealDetail() {
  const { id } = useParams();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addItem, openCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    api.get(`/meals/${id}`).then(({ data }) => setMeal(data.data.meal)).finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    addItem(meal, isAuthenticated());
    toast.success(`${meal.name} added to cart!`);
    openCart();
  };

  if (loading) return <LoadingSpinner className="min-h-screen" />;
  if (!meal) return <div className="min-h-screen flex items-center justify-center text-slate-400">Meal not found</div>;

  const macros = [
    { label: 'Calories', value: meal.calories, unit: 'kcal', icon: '⚡' },
    { label: 'Protein', value: meal.protein, unit: 'g', icon: '💪' },
    { label: 'Carbs', value: meal.carbs, unit: 'g', icon: '🌾' },
    { label: 'Fat', value: meal.fat, unit: 'g', icon: '🥑' },
  ];

  return (
    <div className="pt-24 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <Link to="/meals" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to meals
        </Link>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="card-glass rounded-3xl aspect-square flex items-center justify-center text-[8rem]">
            {meal.emoji}
          </div>
          <div>
            {meal.isVegan && (
              <span className="inline-flex items-center gap-1 bg-brand-500/10 text-brand-400 text-xs font-bold px-3 py-1 rounded-full mb-4">
                <Leaf size={12} /> Vegan
              </span>
            )}
            <h1 className="font-display text-4xl font-bold text-white mb-3">{meal.name}</h1>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1 text-sm">
                <Star size={14} className="text-yellow-400 fill-yellow-400" />
                <span className="text-white font-semibold">{meal.rating?.toFixed(1)}</span>
                <span className="text-slate-500">({meal.reviewCount} reviews)</span>
              </div>
              {meal.category && (
                <span className="text-xs bg-white/6 text-slate-400 px-2.5 py-1 rounded-lg">
                  {meal.category.name}
                </span>
              )}
            </div>
            <p className="text-slate-400 leading-relaxed mb-6">{meal.description}</p>

            {macros[0].value && (
              <div className="grid grid-cols-4 gap-3 mb-8">
                {macros.map((m) => (
                  <div key={m.label} className="card-glass rounded-xl p-3 text-center">
                    <div className="text-lg mb-1">{m.icon}</div>
                    <div className="font-bold text-white text-sm">{m.value}{m.unit}</div>
                    <div className="text-[10px] text-slate-500">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            {meal.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {meal.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-white/6 text-slate-400 px-2.5 py-1 rounded-lg">{tag}</span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4">
              <span className="font-display text-4xl font-bold text-brand-400">₹{meal.price?.toLocaleString("en-IN")}</span>
              <button onClick={handleAdd} className="btn-brand flex-1 py-4 text-base rounded-2xl">
                Add to Cart →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
