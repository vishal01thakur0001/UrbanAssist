import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, ChevronRight, CheckCircle, XCircle, Loader } from 'lucide-react';
import { bookingAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader, TableRowSkeleton } from '../components/Skeletons';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'status-pending',
  accepted: 'status-accepted',
  completed: 'status-completed',
  rejected: 'status-rejected',
  cancelled: 'status-cancelled',
};

export default function UserDashboard() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tab === 'bookings') {
      setLoading(true);
      bookingAPI.getAll()
        .then(({ data }) => setBookings(data.bookings || []))
        .catch(() => setBookings([]))
        .finally(() => setLoading(false));
    }
    if (tab === 'profile') {
      userAPI.getProfile().then(({ data }) => {
        setProfile({ name: data.user.name || '', phone: data.user.phone || '', address: data.user.address || '' });
        setLoading(false);
      });
    }
  }, [tab]);

  const cancelBooking = async (id) => {
    try {
      await bookingAPI.updateStatus(id, 'cancelled');
      setBookings((prev) => prev.map((b) => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch {
      toast.error('Failed to cancel booking');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(profile);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const TABS = [
    { id: 'bookings', label: 'My Bookings' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white">
            Welcome, <span className="text-brand-400">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-white/40 mt-1">Manage your bookings and account</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 mb-8 p-1 bg-dark-700 rounded-xl w-full sm:w-fit overflow-x-auto scrollbar-hide">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setLoading(true); }}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === t.id ? 'bg-brand-500 text-white shadow-glow' : 'text-white/50 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* BOOKINGS TAB */}
        {tab === 'bookings' && (
          <div>
            {loading ? (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <tbody>{Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)}</tbody>
                </table>
              </div>
            ) : bookings.length === 0 ? (
              <div className="card p-16 text-center">
                <p className="text-5xl mb-4">📋</p>
                <h3 className="text-xl font-bold text-white mb-2">No bookings yet</h3>
                <p className="text-white/40 mb-6">Book a service to get started</p>
                <Link to="/services" className="btn-primary inline-flex">Browse Services</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b, i) => (
                  <motion.div
                    key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5"
                  >
                    <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                      🛠️
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <h4 className="font-bold text-white">{b.serviceId?.title || 'Service'}</h4>
                        <span className={STATUS_COLORS[b.status] || 'badge bg-white/10 text-white/50'}>
                          {b.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-white/40 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(b.date).toLocaleDateString()}</span>
                        {b.timeSlot && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{b.timeSlot}</span>}
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{b.address?.slice(0, 30)}...</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-brand-400">₹{b.totalPrice}</span>
                      {b.status === 'pending' && (
                        <button onClick={() => cancelBooking(b._id)} className="btn-danger text-xs py-1.5 px-3">
                          Cancel
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6 text-center">
              <div className="w-20 h-20 bg-brand-500 rounded-full flex items-center justify-center text-3xl font-black mx-auto mb-4">
                {user?.name?.charAt(0)}
              </div>
              <h3 className="font-bold text-white text-lg">{user?.name}</h3>
              <p className="text-white/40 text-sm">{user?.email}</p>
              <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20 mt-3 capitalize">{user?.role}</span>
            </div>

            <div className="md:col-span-2 card p-6">
              <h3 className="font-bold text-white text-lg mb-5">Edit Profile</h3>
              <form onSubmit={saveProfile} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input type="text" className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input type="tel" className="input" placeholder="+91 XXXXX XXXXX" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Address</label>
                  <textarea className="input resize-none" rows={3} placeholder="Your address" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                </div>
                <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
