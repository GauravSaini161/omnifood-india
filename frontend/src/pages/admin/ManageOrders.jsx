import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const STATUSES = ['pending', 'confirmed', 'preparing', 'delivering', 'delivered', 'cancelled'];

const STATUS_COLORS = {
  pending: 'bg-yellow-500/15 text-yellow-400',
  confirmed: 'bg-blue-500/15 text-blue-400',
  preparing: 'bg-purple-500/15 text-purple-400',
  delivering: 'bg-orange-500/15 text-orange-400',
  delivered: 'bg-brand-500/15 text-brand-400',
  cancelled: 'bg-red-500/15 text-red-400',
};

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () =>
    api.get('/orders').then(({ data }) => setOrders(data.data.orders || [])).finally(() => setLoading(false));

  useEffect(() => { fetch(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Status updated');
      setOrders(orders.map(o => o._id === id ? { ...o, status } : o));
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-white mb-8">Manage Orders ({orders.length})</h1>
      <div className="card-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-white/6">
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Update Status'].map(h => (
                  <th key={h} className="px-5 py-4 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-white/2 transition-colors">
                  <td className="px-5 py-4 text-slate-400 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-4 text-slate-200">{order.user?.name || 'Unknown'}</td>
                  <td className="px-5 py-4 text-slate-400">{order.items?.length} items</td>
                  <td className="px-5 py-4 text-white font-semibold">₹{order.total?.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${STATUS_COLORS[order.status] || 'bg-white/8 text-slate-400'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className="bg-white/5 border border-white/10 text-slate-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-brand-500 cursor-pointer"
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-16 text-slate-500">No orders found</div>
          )}
        </div>
      </div>
    </div>
  );
}
