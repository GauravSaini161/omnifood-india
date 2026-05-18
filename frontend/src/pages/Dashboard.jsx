import { useEffect, useState } from 'react';
import { Package, ShoppingBag, DollarSign, UtensilsCrossed, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const STATUS_COLORS = {
  pending:    'bg-yellow-500/15 text-yellow-400',
  confirmed:  'bg-blue-500/15 text-blue-400',
  preparing:  'bg-purple-500/15 text-purple-400',
  delivering: 'bg-orange-500/15 text-orange-400',
  delivered:  'bg-brand-500/15 text-brand-400',
  cancelled:  'bg-red-500/15 text-red-400',
};

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.data.orders || [])).finally(() => setLoading(false));
  }, []);

  const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
  const totalMeals = orders.reduce((s, o) => s + o.items.reduce((ss, i) => ss + i.quantity, 0), 0);
  const delivered  = orders.filter(o => o.status === 'delivered').length;

  if (loading) return <LoadingSpinner className="min-h-screen" />;

  return (
    <div className="pt-24 pb-20 px-6 md:px-12 min-h-screen" style={{ color: 'var(--text-primary)' }}>
      <div className="max-w-4xl mx-auto">
        {/* Welcome */}
        <div className="mb-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-slate-500 mt-2 text-sm">Track your orders and manage your account.</p>
          </div>
          <Link to="/meals" className="btn-brand px-5 py-2.5 rounded-xl text-sm">+ Order Meals</Link>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Orders', value: orders.length,                 icon: '📦' },
            { label: 'Delivered',    value: delivered,                      icon: '✅' },
            { label: 'Total Spent',  value: `₹${totalSpent.toLocaleString("en-IN")}`,   icon: '💰' },
            { label: 'Meals Eaten',  value: totalMeals,                    icon: '🍽️' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="card-glass rounded-2xl p-5">
              <div className="text-2xl mb-2">{icon}</div>
              <div className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Orders */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Order History</h2>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <Package size={56} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No orders yet</p>
            <p className="text-sm mb-8">Your order history will appear here</p>
            <Link to="/meals" className="btn-brand px-8 py-3.5 rounded-2xl">Order your first meal →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order._id} className="card-glass rounded-2xl p-5 flex items-center gap-4 hover:border-brand-500/20 transition-all">
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-2xl flex-shrink-0">
                  {order.items[0]?.emoji || '📦'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {' · '}{order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    {' · '}{order.items.slice(0,2).map(i => i.name).join(', ')}{order.items.length > 2 ? '...' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${STATUS_COLORS[order.status] || 'bg-white/8 text-slate-400'}`}>
                    {order.status}
                  </span>
                  <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    ${order.total?.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
