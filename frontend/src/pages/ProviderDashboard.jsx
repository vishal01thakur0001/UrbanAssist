import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Package, Calendar, TrendingUp, Edit, Trash2, Eye, ToggleLeft } from 'lucide-react';
import { serviceAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ServiceCardSkeleton, TableRowSkeleton } from '../components/Skeletons';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'status-pending', accepted: 'status-accepted',
  completed: 'status-completed', rejected: 'status-rejected', cancelled: 'status-cancelled',
};

const CATEGORIES = ['Plumbing','Electrical','Tutoring','Cleaning','Carpentry','Painting','Gardening','Security','IT Support','Other'];

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editService, setEditService] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', price: '', category: 'Plumbing', priceType: 'hourly', location: '' });

  useEffect(() => {
    if (tab === 'overview' || tab === 'services') {
      serviceAPI.getMy().then(({ data }) => setServices(data.services || [])).finally(() => setLoading(false));
    }
    if (tab === 'bookings') {
      setLoading(true);
      bookingAPI.getAll().then(({ data }) => setBookings(data.bookings || [])).finally(() => setLoading(false));
    }
  }, [tab]);

  const openCreateModal = () => {
    setEditService(null);
    setForm({ title: '', description: '', price: '', category: 'Plumbing', priceType: 'hourly', location: '' });
    setShowModal(true);
  };

  const openEditModal = (svc) => {
    setEditService(svc);
    setForm({ title: svc.title, description: svc.description, price: svc.price, category: svc.category, priceType: svc.priceType, location: svc.location || '' });
    setShowModal(true);
  };

  const saveService = async (e) => {
    e.preventDefault();
    try {
      if (editService) {
        const { data } = await serviceAPI.update(editService._id, form);
        setServices((prev) => prev.map((s) => s._id === editService._id ? data.service : s));
        toast.success('Service updated!');
      } else {
        const { data } = await serviceAPI.create(form);
        setServices((prev) => [data.service, ...prev]);
        toast.success('Service created!');
      }
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    }
  };

  const deleteService = async (id) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await serviceAPI.delete(id);
      setServices((prev) => prev.filter((s) => s._id !== id));
      toast.success('Service deleted');
    } catch {
      toast.error('Failed to delete service');
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await bookingAPI.updateStatus(id, status);
      setBookings((prev) => prev.map((b) => b._id === id ? { ...b, status } : b));
      toast.success(`Booking ${status}`);
    } catch {
      toast.error('Failed to update booking');
    }
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'services', label: 'My Services', icon: Package },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
  ];

  const stats = [
    { label: 'Total Services', value: services.length, color: 'text-brand-400' },
    { label: 'Total Bookings', value: bookings.length, color: 'text-green-400' },
    { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'text-yellow-400' },
    { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, color: 'text-emerald-400' },
  ];

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">Provider Dashboard</h1>
            <p className="text-white/40">Manage your services and bookings</p>
          </div>
          <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Add Service
          </button>
        </div>

        {/* Tab Nav */}
        <div className="flex gap-1 mb-8 p-1 bg-dark-700 rounded-xl w-full sm:w-fit overflow-x-auto scrollbar-hide">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setLoading(true); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                tab === t.id ? 'bg-brand-500 text-white shadow-glow' : 'text-white/50 hover:text-white'
              }`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="card p-5">
                  <p className="text-white/40 text-xs font-medium uppercase tracking-wider mb-2">{s.label}</p>
                  <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
                </motion.div>
              ))}
            </div>
            <div className="card p-6">
              <h3 className="font-bold text-white mb-4">Recent Bookings</h3>
              {bookings.slice(0, 5).map(b => (
                <div key={b._id} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{b.serviceId?.title}</p>
                    <p className="text-xs text-white/40">{b.userId?.name} · {new Date(b.date).toLocaleDateString()}</p>
                  </div>
                  <span className={STATUS_COLORS[b.status]}>{b.status}</span>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-white/30 text-sm text-center py-4">No bookings yet</p>}
            </div>
          </div>
        )}

        {/* SERVICES */}
        {tab === 'services' && (
          <div>
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => <ServiceCardSkeleton key={i} />)}
              </div>
            ) : services.length === 0 ? (
              <div className="card p-16 text-center">
                <p className="text-5xl mb-4">📦</p>
                <h3 className="text-xl font-bold text-white mb-2">No services yet</h3>
                <button onClick={openCreateModal} className="btn-primary mt-4 inline-flex items-center gap-2"><Plus className="w-4 h-4" /> Add Your First Service</button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((s) => (
                  <div key={s._id} className="card p-5 space-y-4">
                    <div>
                      <h4 className="font-bold text-white">{s.title}</h4>
                      <p className="text-white/40 text-sm line-clamp-2 mt-1">{s.description}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-brand-400 font-bold">₹{s.price}/{s.priceType}</span>
                      <span className="badge bg-white/5 text-white/50 text-[11px]">{s.category}</span>
                    </div>
                    <div className="flex gap-2 pt-1 border-t border-white/5">
                      <Link to={`/services/${s._id}`} className="btn-secondary flex-1 text-xs py-2 flex items-center justify-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <button onClick={() => openEditModal(s)} className="btn-secondary flex-1 text-xs py-2 flex items-center justify-center gap-1">
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => deleteService(s._id)} className="btn-danger flex-1 text-xs py-2 flex items-center justify-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BOOKINGS */}
        {tab === 'bookings' && (
          <div className="card overflow-x-auto">
            {loading ? (
              <table className="w-full min-w-[700px]"><tbody>{Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)}</tbody></table>
            ) : bookings.length === 0 ? (
              <div className="p-16 text-center">
                <p className="text-5xl mb-4">📅</p>
                <h3 className="text-lg font-bold text-white">No bookings received yet</h3>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5 text-left">
                      {['Service', 'Customer', 'Date', 'Total', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-white">{b.serviceId?.title}</td>
                        <td className="px-4 py-4 text-sm text-white/60">{b.userId?.name}</td>
                        <td className="px-4 py-4 text-sm text-white/60">{new Date(b.date).toLocaleDateString()}</td>
                        <td className="px-4 py-4 text-sm font-bold text-brand-400">₹{b.totalPrice}</td>
                        <td className="px-4 py-4"><span className={STATUS_COLORS[b.status]}>{b.status}</span></td>
                        <td className="px-4 py-4">
                          {b.status === 'pending' && (
                            <div className="flex gap-2">
                              <button onClick={() => updateBookingStatus(b._id, 'accepted')} className="text-xs bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-500/30 transition-colors">Accept</button>
                              <button onClick={() => updateBookingStatus(b._id, 'rejected')} className="text-xs bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors">Reject</button>
                            </div>
                          )}
                          {b.status === 'accepted' && (
                            <button onClick={() => updateBookingStatus(b._id, 'completed')} className="text-xs bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors">Mark Complete</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="relative card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-black text-white mb-6">{editService ? 'Edit Service' : 'Add New Service'}</h2>
            <form onSubmit={saveService} className="space-y-4">
              <div>
                <label className="label">Service Title *</label>
                <input required className="input" placeholder="e.g. Expert Home Plumbing" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea required rows={3} className="input resize-none" placeholder="Describe your service in detail..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category *</label>
                  <select required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c} className="bg-dark-700">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Price Type</label>
                  <select className="input" value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value })}>
                    {['hourly', 'fixed', 'daily'].map(t => <option key={t} value={t} className="bg-dark-700 capitalize">{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Price (₹) *</label>
                <input required type="number" min="0" className="input" placeholder="e.g. 500" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input" placeholder="e.g. Delhi, Mumbai..." value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 py-3 font-bold">{editService ? 'Save Changes' : 'Create Service'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-6">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
