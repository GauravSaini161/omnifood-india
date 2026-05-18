import { useEffect, useState } from 'react';
import { Trash2, Shield, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { useAuthStore } from '../../store/authStore';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { user: currentUser } = useAuthStore();

  const fetch = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (search) params.set('search', search);
    api.get(`/admin/users?${params}`)
      .then(({ data }) => {
        setUsers(data.data.users || []);
        setTotal(data.data.total || 0);
        setTotalPages(data.data.pages || 1);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [page]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetch(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleRole = async (user) => {
    if (user._id === currentUser?._id) return toast.error("Can't change your own role");
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await api.put(`/admin/users/${user._id}`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetch();
    } catch { toast.error('Failed to update role'); }
  };

  const deleteUser = async (id) => {
    if (id === currentUser?._id) return toast.error("Can't delete yourself");
    if (!confirm('Delete this user permanently?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetch();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Manage Users</h1>
          <p className="text-slate-500 text-sm mt-1">{total} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-sm mb-6">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..." className="input-dark pl-10 text-sm" />
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="card-glass rounded-2xl overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-white/6">
                    {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-4 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4">
                  {users.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-500">No users found</td></tr>
                  ) : users.map((user) => (
                    <tr key={user._id} className="hover:bg-white/2 transition-colors">
                      <td className="px-5 py-4 text-slate-200 font-medium">{user.name}</td>
                      <td className="px-5 py-4 text-slate-400 text-xs">{user.email}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                          user.role === 'admin' ? 'bg-brand-500/15 text-brand-400' : 'bg-white/6 text-slate-400'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          user.isActive !== false ? 'text-brand-400' : 'text-red-400'
                        }`}>
                          {user.isActive !== false ? '● Active' : '● Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleRole(user)} title={`Make ${user.role === 'admin' ? 'user' : 'admin'}`}
                            className="w-8 h-8 bg-brand-500/10 text-brand-400 rounded-lg flex items-center justify-center hover:bg-brand-500/20 transition-all">
                            <Shield size={14} />
                          </button>
                          <button onClick={() => deleteUser(user._id)}
                            className="w-8 h-8 bg-red-500/10 text-red-400 rounded-lg flex items-center justify-center hover:bg-red-500/20 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="w-8 h-8 card-glass rounded-lg flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-40 transition-all">
                  <ChevronLeft size={14} />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="w-8 h-8 card-glass rounded-lg flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-40 transition-all">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
