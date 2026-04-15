import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Package, Calendar, TrendingUp, Shield, RefreshCw } from 'lucide-react';
import { userAPI } from '../services/api';
import { StatCardSkeleton, TableRowSkeleton } from '../components/Skeletons';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import toast from 'react-hot-toast';

const STATUS_COLORS_MAP = {
  pending: '#eab308', accepted: '#3b82f6',
  completed: '#22c55e', rejected: '#ef4444', cancelled: '#6b7280',
};
const PIE_COLORS = ['#6172f5', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const STAT_COLORS = {
  totalUsers: 'text-blue-400', totalProviders: 'text-purple-400',
  totalBookings: 'text-brand-400', totalServices: 'text-green-400',
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [aRes, uRes] = await Promise.all([userAPI.getAnalytics(), userAPI.getAll()]);
      setAnalytics(aRes.data.analytics);
      setUsers(uRes.data.users || []);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const refresh = () => { setRefreshing(true); load(); };

  const changeUserRole = async (id, role) => {
    try {
      await userAPI.updateRole(id, role);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
  ];

  const topStats = analytics ? [
    { label: 'Total Users', value: analytics.totalUsers, icon: Users, color: STAT_COLORS.totalUsers },
    { label: 'Providers', value: analytics.totalProviders, icon: Shield, color: STAT_COLORS.totalProviders },
    { label: 'Total Bookings', value: analytics.totalBookings, icon: Calendar, color: STAT_COLORS.totalBookings },
    { label: 'Services Listed', value: analytics.totalServices, icon: Package, color: STAT_COLORS.totalServices },
  ] : [];

  const ROLE_COLORS = { user: 'text-blue-400 bg-blue-500/10 border-blue-500/20', provider: 'text-purple-400 bg-purple-500/10 border-purple-500/20', admin: 'text-red-400 bg-red-500/10 border-red-500/20' };

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Shield className="w-8 h-8 text-brand-400" /> Admin Dashboard
            </h1>
            <p className="text-white/40 mt-1">Platform-wide analytics and management</p>
          </div>
          <button onClick={refresh} disabled={refreshing} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 bg-dark-700 rounded-xl w-fit">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === t.id ? 'bg-brand-500 text-white shadow-glow' : 'text-white/50 hover:text-white'
              }`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Top Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
                : topStats.map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="card p-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">{s.label}</p>
                      <s.icon className={`w-5 h-5 ${s.color}`} />
                    </div>
                    <p className={`text-4xl font-black ${s.color}`}>{s.value}</p>
                  </motion.div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Booking Status Chart (Pie) */}
              {analytics?.bookingStats && analytics.bookingStats.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-bold text-white mb-5">Booking Status Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={analytics.bookingStats}
                        dataKey="count"
                        nameKey="_id"
                        cx="50%" cy="50%"
                        outerRadius={90}
                        label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}
                      >
                        {analytics.bookingStats.map((entry, i) => (
                          <Cell key={i} fill={STATUS_COLORS_MAP[entry._id] || PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#161a33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Category Popularity Chart (Bar) */}
              {analytics?.categoryStats && analytics.categoryStats.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-bold text-white mb-5">Services by Category</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={analytics.categoryStats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="_id" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: '#161a33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                      <Bar dataKey="count" fill="#6172f5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            {analytics?.recentBookings && (
              <div className="card p-6">
                <h3 className="font-bold text-white mb-4">Recent Bookings</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/5">
                        {['Customer', 'Service', 'Category', 'Status'].map(h => (
                          <th key={h} className="px-3 py-3 text-left text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.recentBookings.map(b => (
                        <tr key={b._id} className="border-b border-white/5 hover:bg-white/2">
                          <td className="px-3 py-4 text-sm text-white">{b.userId?.name}</td>
                          <td className="px-3 py-4 text-sm text-white/60">{b.serviceId?.title}</td>
                          <td className="px-3 py-4 text-sm text-white/40">{b.serviceId?.category}</td>
                          <td className="px-3 py-4">
                            <span className={`status-${b.status}`}>{b.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['User', 'Email', 'Role', 'Joined', 'Change Role'].map(h => (
                      <th key={h} className="px-4 py-4 text-left text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
                    : users.map(u => (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/2">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                              {u.name?.charAt(0)}
                            </div>
                            <span className="text-sm font-medium text-white truncate max-w-[120px]">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-white/50 truncate max-w-[180px]">{u.email}</td>
                        <td className="px-4 py-4">
                          <span className={`badge border ${ROLE_COLORS[u.role] || 'text-white/50 bg-white/5 border-white/10'} capitalize`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-4 text-sm text-white/40">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <select
                            value={u.role}
                            onChange={(e) => changeUserRole(u._id, e.target.value)}
                            className="bg-dark-600 border border-white/10 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-brand-500"
                          >
                            {['user', 'provider', 'admin'].map(r => (
                              <option key={r} value={r} className="bg-dark-700 capitalize">{r}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
