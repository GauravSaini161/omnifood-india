import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const EMPTY = { name: '', description: '', price: '', calories: '', emoji: '🍽️', isVegan: false, tags: '' };

export default function ManageMeals() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetch = () => api.get('/meals').then(({ data }) => setMeals(data.data.meals || [])).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (meal) => { setEditing(meal._id); setForm({ ...meal, tags: meal.tags?.join(', ') || '' }); setModal(true); };

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...form, price: +form.price, calories: +form.calories, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editing) await api.put(`/meals/${editing}`, payload);
      else await api.post('/meals', payload);
      toast.success(editing ? 'Meal updated' : 'Meal created');
      setModal(false); fetch();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this meal?')) return;
    await api.delete(`/meals/${id}`);
    toast.success('Meal deleted');
    setMeals(meals.filter(m => m._id !== id));
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Manage Meals ({meals.length})</h1>
        <button onClick={openCreate} className="btn-brand flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm">
          <Plus size={16} /> Add Meal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meals.map((meal) => (
          <div key={meal._id} className="card-glass rounded-2xl p-5 flex gap-4 items-start">
            <div className="text-4xl">{meal.emoji}</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-200 truncate">{meal.name}</p>
              <p className="text-brand-400 font-bold text-sm">₹{meal.price?.toLocaleString("en-IN")}</p>
              <p className="text-xs text-slate-500 truncate mt-1">{meal.description}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <button onClick={() => openEdit(meal)} className="w-8 h-8 bg-blue-500/10 text-blue-400 rounded-lg flex items-center justify-center hover:bg-blue-500/20 transition-all">
                <Pencil size={13} />
              </button>
              <button onClick={() => remove(meal._id)} className="w-8 h-8 bg-red-500/10 text-red-400 rounded-lg flex items-center justify-center hover:bg-red-500/20 transition-all">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-dark-900 border border-white/10 rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-white">{editing ? 'Edit Meal' : 'Add Meal'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 bg-white/8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-4">
              {[['name','Name','e.g. Greek Salad'],['emoji','Emoji','🥗'],['description','Description','Describe the meal...'],['price','Price','12.99'],['calories','Calories','350']].map(([key,label,ph]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">{label}</label>
                  {key === 'description'
                    ? <textarea value={form[key]||''} onChange={e => setForm({...form,[key]:e.target.value})} placeholder={ph} rows={3} className="input-dark resize-none" />
                    : <input value={form[key]||''} onChange={e => setForm({...form,[key]:e.target.value})} placeholder={ph} className="input-dark" />
                  }
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Tags (comma-separated)</label>
                <input value={form.tags||''} onChange={e => setForm({...form,tags:e.target.value})} placeholder="Vegan, Asian, Spicy" className="input-dark" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isVegan||false} onChange={e => setForm({...form,isVegan:e.target.checked})} className="rounded text-brand-500" />
                <span className="text-sm text-slate-300">🌱 Vegan</span>
              </label>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(false)} className="btn-ghost-light flex-1 py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={save} disabled={saving} className="btn-brand flex-1 py-2.5 rounded-xl text-sm disabled:opacity-60">
                {saving ? 'Saving...' : (editing ? 'Update' : 'Create')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
