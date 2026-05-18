import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import MealCard from '../components/shared/MealCard';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const SKELETON = Array(9).fill(0);

export default function Meals() {
  const [meals, setMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [vegan, setVegan] = useState(false);
  const [glutenFree, setGlutenFree] = useState(false);
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    api.get('/meals/categories').then(({ data }) => setCategories(data.data.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 9 });
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (selectedCategory) params.set('category', selectedCategory);
    if (vegan) params.set('vegan', 'true');
    if (glutenFree) params.set('glutenFree', 'true');
    if (sort) params.set('sort', sort);
    api.get(`/meals?${params}`)
      .then(({ data }) => {
        setMeals(data.data.meals || []);
        setTotalPages(data.data.pages || 1);
        setTotalCount(data.data.total || 0);
      })
      .finally(() => setLoading(false));
  }, [debouncedSearch, selectedCategory, vegan, glutenFree, sort, page]);

  const resetFilters = () => {
    setSearch(''); setSelectedCategory(''); setVegan(false); setGlutenFree(false); setSort(''); setPage(1);
  };

  const hasFilters = search || selectedCategory || vegan || glutenFree || sort;

  return (
    <div className="pt-24 pb-20 px-6 md:px-12 min-h-screen" style={{ color: 'var(--text-primary)' }}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <p className="section-tag">Our Menu</p>
          <h1 className="section-title mb-2">Explore our meals</h1>
          <p className="text-slate-500 text-sm">{totalCount > 0 ? `${totalCount} meals available` : 'Over 5,000 recipes from world-class chefs'}</p>
        </div>

        {/* Search + filter bar */}
        <div className="flex gap-3 mb-4 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search meals by name..." className="input-dark pl-10" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
              showFilters || hasFilters ? 'border-brand-500 text-brand-400 bg-brand-500/8' : 'border-[var(--border-card)] text-slate-400 hover:text-white'
            }`}>
            <SlidersHorizontal size={15} /> Filters
            {hasFilters && <span className="w-4 h-4 bg-brand-500 text-white text-[10px] rounded-full flex items-center justify-center">!</span>}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="card-glass rounded-2xl p-5 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Category</label>
              <select value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
                className="input-dark text-sm">
                <option value="">All categories</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Sort by</label>
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
                className="input-dark text-sm">
                <option value="">Default</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="rating_desc">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 justify-end">
              <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                <input type="checkbox" checked={vegan} onChange={e => { setVegan(e.target.checked); setPage(1); }}
                  className="rounded border-white/20 bg-white/5 text-brand-500 focus:ring-brand-500" />
                🌱 Vegan only
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                <input type="checkbox" checked={glutenFree} onChange={e => { setGlutenFree(e.target.checked); setPage(1); }}
                  className="rounded border-white/20 bg-white/5 text-brand-500 focus:ring-brand-500" />
                🌾 Gluten-free
              </label>
            </div>
            <div className="flex items-end">
              {hasFilters && (
                <button onClick={resetFilters} className="text-sm text-slate-500 hover:text-red-400 transition-colors w-full text-left">
                  × Clear all filters
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Active filter chips */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {search && <span className="text-xs bg-brand-500/12 text-brand-400 px-3 py-1 rounded-full">Search: "{search}"</span>}
            {vegan && <span className="text-xs bg-brand-500/12 text-brand-400 px-3 py-1 rounded-full">🌱 Vegan</span>}
            {glutenFree && <span className="text-xs bg-brand-500/12 text-brand-400 px-3 py-1 rounded-full">🌾 Gluten-free</span>}
            {sort && <span className="text-xs bg-brand-500/12 text-brand-400 px-3 py-1 rounded-full">Sorted: {sort.replace('_', ' ')}</span>}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKELETON.map((_, i) => (
              <div key={i} className="card-glass rounded-2xl overflow-hidden animate-pulse">
                <div className="h-44 bg-white/5" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-white/5 rounded-lg w-3/4" />
                  <div className="h-3 bg-white/5 rounded-lg w-full" />
                  <div className="h-3 bg-white/5 rounded-lg w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : meals.length === 0 ? (
          <div className="text-center py-24 text-slate-500">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-lg font-medium mb-2">No meals found</p>
            <p className="text-sm mb-6">Try adjusting your search or filters</p>
            <button onClick={resetFilters} className="btn-brand px-6 py-2.5 rounded-xl text-sm">Clear filters</button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {meals.map((meal) => <MealCard key={meal._id} meal={meal} />)}
          </motion.div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 card-glass rounded-xl text-sm text-slate-400 hover:text-white disabled:opacity-40 transition-all">
              ← Prev
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === p ? 'bg-brand-500 text-white' : 'card-glass text-slate-400 hover:text-white'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 card-glass rounded-xl text-sm text-slate-400 hover:text-white disabled:opacity-40 transition-all">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
