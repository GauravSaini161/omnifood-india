import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Users, ShoppingBag, UtensilsCrossed, IndianRupee, TrendingUp, Package } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STATUS_COLORS = {
  pending: 'text-yellow-400', confirmed: 'text-blue-400', preparing: 'text-purple-400',
  delivering: 'text-orange-400', delivered: 'text-brand-400', cancelled: 'text-red-400',
};
const PIE_COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-900 border border-white/10 rounded-xl p-3 text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' && p.name?.includes('Revenue') ? `₹${p.value.toLocaleString("en-IN")}` : p.value}</p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data: d }) => setData(d.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-slate-500">Failed to load dashboard</div>;

  const { stats, recentOrders = [], monthlyRevenue = [] } = data;

  const revenueChart = MONTHS.map((month, i) => {
    const found = monthlyRevenue.find(r => r._id === i + 1);
    return { month, Revenue: found?.revenue || 0, Orders: found?.count || 0 };
  }).slice(-6);

  // Orders by status for pie
  const statusCounts = recentOrders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  const kpis = [
    { label: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', trend: '+12%' },
    { label: 'Total Orders', value: stats.orders, icon: ShoppingBag, color: 'text-purple-400', bg: 'bg-purple-500/10', trend: '+8%' },
    { label: 'Active Meals', value: stats.meals, icon: UtensilsCrossed, color: 'text-orange-400', bg: 'bg-orange-500/10', trend: '+3' },
    { label: 'Total Revenue', value: `₹${((stats.revenue || 0)).toLocaleString("en-IN")}`, icon: IndianRupee, color: 'text-brand-400', bg: 'bg-brand-500/10', trend: '+24%' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, Admin. Here's what's happening.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map(({ label, value, icon: Icon, color, bg, trend }) => (
          <div key={label} className="card-glass rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className={color} />
              </div>
              <span className="text-xs text-brand-400 font-semibold bg-brand-500/10 px-2 py-0.5 rounded-full">{trend}</span>
            </div>
            <div className="font-display text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Bar Chart */}
        <div className="lg:col-span-2 card-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-bold text-white">Revenue & Orders</h2>
            <span className="text-xs text-slate-500">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueChart} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v.toLocaleString("en-IN")}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Revenue" fill="#22c55e" radius={[5,5,0,0]} maxBarSize={32} />
              <Bar dataKey="Orders" fill="#3b82f6" radius={[5,5,0,0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by Status Pie */}
        <div className="card-glass rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white mb-6">Order Status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-slate-600 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Revenue trend line */}
      <div className="card-glass rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-lg font-bold text-white">Revenue Trend</h2>
          <div className="flex items-center gap-1 text-brand-400 text-xs font-semibold">
            <TrendingUp size={14} /> Growing
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={revenueChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v.toLocaleString("en-IN")}`} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="Revenue" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: '#22c55e', r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Orders Table */}
      <div className="card-glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg font-bold text-white">Recent Orders</h2>
          <a href="/admin/orders" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-white/6">
                <th className="pb-3 font-semibold">Order</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Items</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {recentOrders.slice(0, 8).map((order) => (
                <tr key={order._id} className="hover:bg-white/2 transition-colors">
                  <td className="py-3 text-slate-400 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="py-3 text-slate-300">{order.user?.name || 'Unknown'}</td>
                  <td className="py-3 text-slate-500">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</td>
                  <td className="py-3">
                    <span className={`text-xs font-semibold capitalize ${STATUS_COLORS[order.status] || 'text-slate-400'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-white font-semibold text-right">₹{order.total?.toLocaleString("en-IN")}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-slate-500">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
