import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Star, Briefcase, MapPin, SlidersHorizontal,
  ChevronDown, X, MessageSquare, Award, Users,
} from 'lucide-react';
import { providerAPI } from '../services/api';

const CATEGORY_LIST = [
  'All','Plumbing','Electrical','Tutoring','Cleaning',
  'Carpentry','Painting','Gardening','Security','IT Support','Other',
];

const CATEGORY_EMOJIS = {
  Plumbing:'🔧', Electrical:'⚡', Tutoring:'📚', Cleaning:'🧹',
  Carpentry:'🪚', Painting:'🎨', Gardening:'🌿', Security:'🔒',
  'IT Support':'💻', Other:'⚙️',
};

const SORT_OPTIONS = [
  { value: 'rating',   label: 'Top Rated' },
  { value: 'reviews',  label: 'Most Reviewed' },
  { value: 'services', label: 'Most Services' },
];

// ─── ProviderCard ─────────────────────────────────────────────────────────────
function ProviderCard({ provider, index }) {
  const initials = provider.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  const topCats  = (provider.categories || []).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link to={`/providers/${provider._id}`} className="block group">
        <div className="card-hover p-0 overflow-hidden">
          {/* Card top gradient banner */}
          <div className="h-20 bg-gradient-to-br from-brand-600/30 via-purple-600/20 to-transparent relative">
            <div className="absolute inset-0 opacity-30"
              style={{ backgroundImage: `radial-gradient(circle at 20% 50%, rgba(97,114,245,0.4) 0%, transparent 60%)` }} />
          </div>

          {/* Avatar overlapping banner */}
          <div className="px-5 pb-5 -mt-10 relative">
            <div className="flex items-end justify-between mb-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-xl font-black text-white shadow-glow border-2 border-dark-700 shrink-0">
                {initials}
              </div>
              {provider.avgRating > 0 && (
                <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-3 py-1 mb-1">
                  <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                  <span className="text-sm font-bold text-yellow-400">{provider.avgRating}</span>
                  <span className="text-[11px] text-white/40">({provider.totalReviews})</span>
                </div>
              )}
            </div>

            <h3 className="font-bold text-white text-lg mb-1 group-hover:text-brand-400 transition-colors">
              {provider.name}
            </h3>

            {provider.address && (
              <div className="flex items-center gap-1.5 text-white/40 text-xs mb-3">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{provider.address}</span>
              </div>
            )}

            {/* Category chips */}
            {topCats.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {topCats.map(cat => (
                  <span key={cat} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/5 border border-white/10 text-white/60">
                    {CATEGORY_EMOJIS[cat] || '⚙️'} {cat}
                  </span>
                ))}
                {(provider.categories?.length || 0) > 3 && (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-brand-500/10 border border-brand-500/20 text-brand-400">
                    +{provider.categories.length - 3} more
                  </span>
                )}
              </div>
            )}

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/5">
              <div className="text-center">
                <p className="text-lg font-black text-brand-400">{provider.serviceCount}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">Services</p>
              </div>
              <div className="text-center border-x border-white/5">
                <p className="text-lg font-black text-emerald-400">{provider.totalReviews}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">Reviews</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-black text-white">₹{provider.minPrice}+</p>
                <p className="text-[10px] text-white/40 uppercase tracking-wider">From</p>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ─── ProviderCardSkeleton ─────────────────────────────────────────────────────
function ProviderCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-busy="true" role="status" aria-label="Loading provider">
      <div className="skeleton h-20 rounded-none" />
      <div className="px-5 pb-5 -mt-4 space-y-3">
        <div className="skeleton h-14 w-14 rounded-2xl" />
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="flex gap-2">
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-20 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-3 pt-3">
          {[0,1,2].map(i => <div key={i} className="skeleton h-8 rounded-lg" />)}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProvidersPage() {
  const [providers,    setProviders]    = useState([]);
  const [total,        setTotal]        = useState(0);
  const [pages,        setPages]        = useState(1);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [showFilters,  setShowFilters]  = useState(false);
  const [localSearch,  setLocalSearch]  = useState('');
  const [filters, setFilters] = useState({
    search: '', category: 'All', sort: 'rating', page: 1,
  });
  const timerRef = useRef(null);

  const fetchProviders = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        sort: filters.sort,
        page: filters.page,
        limit: 12,
        ...(filters.category !== 'All' && { category: filters.category }),
        ...(filters.search && { search: filters.search }),
      };
      const { data } = await providerAPI.getAll(params);
      setProviders(data.providers || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load providers');
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProviders(); }, [filters]);

  const handleSearchInput = (val) => {
    setLocalSearch(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFilters(p => ({ ...p, search: val, page: 1 }));
    }, 420);
  };

  const handleFilter = (key, value) =>
    setFilters(p => ({ ...p, [key]: value, page: 1 }));

  const clearFilters = () => {
    setLocalSearch('');
    setFilters({ search: '', category: 'All', sort: 'rating', page: 1 });
  };

  const hasActive = filters.category !== 'All' || filters.search;

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Hero Header ── */}
        <div className="mb-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/15 border border-brand-500/25 text-brand-400 text-sm font-semibold mb-4">
              <Users className="w-4 h-4" /> Trusted Professionals
            </span>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
              Meet Our <span className="text-brand-400">Providers</span>
            </h1>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              {loading ? 'Searching…' : `${total} verified service professionals ready to help`}
            </p>
          </motion.div>
        </div>

        {/* ── Search + Controls ── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              placeholder="Search providers or services…"
              value={localSearch}
              onChange={e => handleSearchInput(e.target.value)}
              className="input pl-12"
              aria-label="Search providers"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-brand-500/50 text-brand-400' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasActive && <span className="w-2 h-2 bg-brand-400 rounded-full" />}
          </button>
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={e => handleFilter('sort', e.target.value)}
              className="input appearance-none pr-10 cursor-pointer"
              aria-label="Sort providers"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value} className="bg-dark-700">{o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>

        {/* ── Filter Panel ── */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              key="filters"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="card p-6 mb-6"
            >
              <label className="label">Filter by Category</label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
                {CATEGORY_LIST.map(cat => (
                  <button
                    key={cat}
                    onClick={() => handleFilter('category', cat)}
                    aria-pressed={filters.category === cat}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                      filters.category === cat
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {cat !== 'All' && CATEGORY_EMOJIS[cat]} {cat}
                  </button>
                ))}
              </div>
              {hasActive && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors mt-4"
                >
                  <X className="w-4 h-4" /> Clear all filters
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Active Filter Tags ── */}
        {hasActive && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.category !== 'All' && (
              <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20">
                {CATEGORY_EMOJIS[filters.category]} {filters.category}
                <button onClick={() => handleFilter('category', 'All')} className="ml-2 hover:text-white">×</button>
              </span>
            )}
            {filters.search && (
              <span className="badge bg-purple-500/15 text-purple-400 border border-purple-500/20">
                "{filters.search}"
                <button onClick={() => { setLocalSearch(''); handleFilter('search', ''); }} className="ml-2 hover:text-white">×</button>
              </span>
            )}
          </div>
        )}

        {/* ── Live announcement for screen readers ── */}
        <div role="status" aria-live="polite" className="sr-only">
          {loading ? 'Loading providers…' : `${total} providers found`}
        </div>

        {/* ── Grid ── */}
        {error ? (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">⚠️</p>
            <h3 className="text-xl font-bold text-white mb-2">Failed to load providers</h3>
            <p className="text-white/40 mb-6">{error}</p>
            <button onClick={fetchProviders} className="btn-primary">Retry</button>
          </div>
        ) : loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <ProviderCardSkeleton key={i} />)}
          </div>
        ) : providers.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">👤</p>
            <h3 className="text-xl font-bold text-white mb-2">No providers found</h3>
            <p className="text-white/40 mb-6">Try changing your filters or search</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {providers.map((p, i) => (
              <ProviderCard key={p._id} provider={p} index={i} />
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setFilters(p => ({ ...p, page: i + 1 }))}
                aria-label={`Page ${i + 1}`}
                aria-current={filters.page === i + 1 ? 'page' : undefined}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                  filters.page === i + 1
                    ? 'bg-brand-500 text-white shadow-glow'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
