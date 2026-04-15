import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Star, MapPin, Phone, ArrowLeft, Briefcase,
  Award, MessageSquare, Calendar, CheckCircle, ChevronRight, Clock,
} from 'lucide-react';
import { providerAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/Skeletons';
import toast from 'react-hot-toast';

const CATEGORY_EMOJIS = {
  Plumbing:'🔧', Electrical:'⚡', Tutoring:'📚', Cleaning:'🧹',
  Carpentry:'🪚', Painting:'🎨', Gardening:'🌿', Security:'🔒',
  'IT Support':'💻', Other:'⚙️',
};

const CATEGORY_COLORS = {
  Plumbing:    'from-blue-500/20 to-cyan-500/20',
  Electrical:  'from-yellow-500/20 to-orange-500/20',
  Tutoring:    'from-purple-500/20 to-pink-500/20',
  Cleaning:    'from-green-500/20 to-emerald-500/20',
  Carpentry:   'from-amber-500/20 to-orange-500/20',
  Painting:    'from-pink-500/20 to-rose-500/20',
  Gardening:   'from-emerald-500/20 to-green-500/20',
  Security:    'from-red-500/20 to-rose-500/20',
  'IT Support':'from-indigo-500/20 to-brand-500/20',
  Other:       'from-gray-500/20 to-slate-500/20',
};

// ── Star row helper ──────────────────────────────────────────────────────────
function StarRow({ rating, size = 'sm' }) {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star
          key={n}
          className={`${dim} transition-colors ${
            n <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/15'
          }`}
        />
      ))}
    </div>
  );
}

// ── Service mini-card ────────────────────────────────────────────────────────
function ServiceMiniCard({ service, index }) {
  const { user } = useAuth();
  const colors = CATEGORY_COLORS[service.category] || CATEGORY_COLORS.Other;
  const emoji  = CATEGORY_EMOJIS[service.category] || '⚙️';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.07 }}
    >
      <Link to={`/services/${service._id}`} className="block group">
        <div className="card-hover p-0 overflow-hidden">
          <div className={`h-24 bg-gradient-to-br ${colors} flex items-center justify-center`}>
            <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{emoji}</span>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-brand-400 transition-colors">
                {service.title}
              </h4>
              <span className="text-brand-400 font-bold text-sm shrink-0">₹{service.price}</span>
            </div>
            <p className="text-white/40 text-xs line-clamp-2 mb-3">{service.description}</p>
            <div className="flex items-center justify-between">
              {service.rating > 0 ? (
                <div className="flex items-center gap-1.5">
                  <StarRow rating={service.rating} />
                  <span className="text-[11px] text-white/40">({service.reviewCount})</span>
                </div>
              ) : (
                <span className="text-[11px] text-white/30">No reviews yet</span>
              )}
              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-white/40">
                {service.priceType || 'hourly'}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ── Review item ──────────────────────────────────────────────────────────────
function ReviewItem({ review }) {
  const initials = review.userId?.name?.charAt(0)?.toUpperCase() || 'U';
  return (
    <div className="flex gap-3 py-4 border-b border-white/5 last:border-0">
      <div className="w-9 h-9 rounded-full bg-brand-500/30 flex items-center justify-center text-sm font-bold text-brand-300 shrink-0">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-sm font-semibold text-white">{review.userId?.name || 'User'}</span>
          <StarRow rating={review.rating} />
          <span className="text-[11px] text-white/30 ml-auto">
            {new Date(review.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
          </span>
        </div>
        {review.serviceId?.title && (
          <p className="text-[11px] text-brand-400/70 mb-1">on "{review.serviceId.title}"</p>
        )}
        <p className="text-white/60 text-sm leading-relaxed">{review.comment}</p>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ProviderProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    providerAPI.getOne(id)
      .then(({ data: d }) => setData(d))
      .catch(err => {
        if (err.name === 'CanceledError') return;
        toast.error('Provider not found');
        navigate('/providers');
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [id]);

  if (loading) return <PageLoader />;
  if (!data)   return null;

  const { provider, services, recentReviews } = data;
  const initials = provider.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

  const statCards = [
    { label: 'Avg Rating',  value: provider.avgRating > 0 ? `${provider.avgRating}★` : '—', color: 'text-yellow-400', icon: Star },
    { label: 'Reviews',     value: provider.totalReviews,    color: 'text-brand-400',   icon: MessageSquare },
    { label: 'Services',    value: provider.serviceCount,    color: 'text-purple-400',  icon: Briefcase },
    { label: 'Completed',   value: provider.completedBookings, color: 'text-emerald-400', icon: CheckCircle },
  ];

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Providers
        </button>

        {/* ── Hero Profile Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden mb-8"
        >
          {/* Banner */}
          <div className="h-40 bg-gradient-to-br from-brand-700/40 via-purple-700/20 to-transparent relative overflow-hidden">
            <div className="absolute inset-0"
              style={{ backgroundImage:'radial-gradient(ellipse at 20% 50%, rgba(97,114,245,0.35) 0%, transparent 65%), radial-gradient(ellipse at 80% 30%, rgba(168,85,247,0.2) 0%, transparent 60%)' }} />
            {/* Floating category pills in banner */}
            {provider.categories.slice(0, 4).map((cat, i) => (
              <motion.span
                key={cat}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 0.4, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="absolute text-2xl select-none pointer-events-none"
                style={{
                  top:  `${20 + (i * 17) % 55}%`,
                  right: `${6 + i * 9}%`,
                }}
              >
                {CATEGORY_EMOJIS[cat]}
              </motion.span>
            ))}
          </div>

          {/* Profile info */}
          <div className="px-6 pb-6 -mt-10 relative">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-5">
              {/* Avatar */}
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type:'spring', stiffness:200 }}
                className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-3xl font-black text-white shadow-glow border-4 border-dark-700 shrink-0"
              >
                {initials}
              </motion.div>

              <div className="flex-1 min-w-0 sm:pb-1">
                <h1 className="text-2xl md:text-3xl font-black text-white mb-1">{provider.name}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-white/50">
                  {provider.avgRating > 0 && (
                    <div className="flex items-center gap-1.5">
                      <StarRow rating={provider.avgRating} size="md" />
                      <span className="font-semibold text-white">{provider.avgRating}</span>
                      <span>({provider.totalReviews} reviews)</span>
                    </div>
                  )}
                  {provider.address && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-400" />
                      <span>{provider.address}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>Joined {new Date(provider.joinedAt).toLocaleDateString('en-IN', { month:'long', year:'numeric' })}</span>
                  </div>
                </div>
              </div>

              {/* CTA — book any of their services */}
              <div className="shrink-0">
                {services.length > 0 ? (
                  <Link
                    to={user ? `/book/${services[0]._id}` : '/login'}
                    className="btn-primary inline-flex items-center gap-2 font-bold"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {user ? 'Book Now' : 'Sign in to Book'}
                  </Link>
                ) : null}
              </div>
            </div>

            {/* Category tags */}
            {provider.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {provider.categories.map(cat => (
                  <span key={cat} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-white/70">
                    {CATEGORY_EMOJIS[cat]} {cat}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {statCards.map(({ label, value, color, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="card p-5 text-center"
            >
              <div className={`w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-3`}>
                <Icon className={`w-4.5 h-4.5 ${color}`} />
              </div>
              <p className={`text-2xl font-black ${color} mb-1`}>{value}</p>
              <p className="text-white/40 text-xs uppercase tracking-wider">{label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Services ── */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-400" />
                Services Offered
                <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20 ml-1">
                  {services.length}
                </span>
              </h2>
              <Link to="/services" className="text-sm text-white/40 hover:text-white transition-colors flex items-center gap-1">
                Browse all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {services.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-4xl mb-3">📦</p>
                <p className="text-white/40 text-sm">No active services</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {services.map((svc, i) => (
                  <ServiceMiniCard key={svc._id} service={svc} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-5">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-5"
            >
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-400" /> Contact
              </h3>
              <div className="space-y-3 text-sm">
                {provider.phone ? (
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3">
                    <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                    <span className="text-white/70">{provider.phone}</span>
                  </div>
                ) : (
                  <p className="text-white/30 text-xs">No contact info provided</p>
                )}
                {provider.address && (
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3">
                    <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                    <span className="text-white/70">{provider.address}</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Price Range */}
            {provider.serviceCount > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="card p-5"
              >
                <h3 className="font-bold text-white mb-3 text-sm uppercase tracking-wider text-white/50">
                  Price Range
                </h3>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-brand-400">₹{provider.minPrice}</span>
                  <span className="text-white/30 mb-1">–</span>
                  <span className="text-xl font-bold text-white/70 mb-0.5">₹{provider.maxPrice}</span>
                </div>
                <p className="text-white/30 text-xs mt-1">Depending on service type</p>
              </motion.div>
            )}

            {/* Quick Book CTA */}
            {services.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="card p-5 bg-gradient-to-br from-brand-600/20 to-purple-600/10 border-brand-500/20"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center">
                    <Award className="w-4 h-4 text-brand-400" />
                  </div>
                  <p className="font-semibold text-white text-sm">Ready to book?</p>
                </div>
                <p className="text-white/40 text-xs mb-4">
                  Browse their {services.length} offering{services.length !== 1 ? 's' : ''} and secure your slot.
                </p>
                <Link
                  to={user ? `/book/${services[0]._id}` : '/login'}
                  className="btn-primary w-full text-center block text-sm font-bold"
                >
                  {user ? `Book ${provider.name.split(' ')[0]}'s Service` : 'Sign in to Book'}
                </Link>
              </motion.div>
            )}
          </div>
        </div>

        {/* ── Recent Reviews ── */}
        {recentReviews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card p-6 mt-10"
          >
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-yellow-400" /> Recent Reviews
            </h2>
            <p className="text-white/40 text-sm mb-5">
              {provider.totalReviews} total review{provider.totalReviews !== 1 ? 's' : ''} across all services
            </p>
            <div>
              {recentReviews.map(r => <ReviewItem key={r._id} review={r} />)}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
