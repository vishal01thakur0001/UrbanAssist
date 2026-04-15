import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, X, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { serviceAPI } from '../services/api';
import ServiceCard from '../components/ServiceCard';
import { ServiceCardSkeleton } from '../components/Skeletons';

const CATEGORIES = ['All','Plumbing','Electrical','Tutoring','Cleaning','Carpentry','Painting','Gardening','Security','IT Support','Other'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    minPrice: '',
    maxPrice: '',
    minRating: '',
    sort: 'newest',
    page: 1,
  });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = {
        ...(filters.category !== 'All' && { category: filters.category }),
        ...(filters.search && { search: filters.search }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.minRating && { minRating: filters.minRating }),
        sort: filters.sort,
        page: filters.page,
        limit: 12,
      };
      const { data } = await serviceAPI.getAll(params);
      setServices(data.services || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ search: '', category: 'All', minPrice: '', maxPrice: '', minRating: '', sort: 'newest', page: 1 });
  };

  const hasActiveFilters = filters.category !== 'All' || filters.minPrice || filters.maxPrice || filters.minRating || filters.search;

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="section-title">Browse Services</h1>
          <p className="section-subtitle">
            {loading ? 'Searching...' : `${total} services available`}
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              placeholder="Search services..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="input pl-12"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-brand-500/50 text-brand-400' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasActiveFilters && <span className="w-2 h-2 bg-brand-400 rounded-full" />}
          </button>
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input appearance-none pr-10 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-dark-700">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>

        {/* Expandable Filter Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="card p-6 mb-6 space-y-5"
          >
            {/* Category Filter */}
            <div>
              <label className="label">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleFilterChange('category', cat)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                      filters.category === cat
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Min Price (₹)</label>
                <input
                  type="number" placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Max Price (₹)</label>
                <input
                  type="number" placeholder="10000"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="input"
                />
              </div>
            </div>

            {/* Min Rating */}
            <div>
              <label className="label">Minimum Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    onClick={() => handleFilterChange('minRating', filters.minRating == r ? '' : r)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                      filters.minRating == r
                        ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-400'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    ⭐ {r}+
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors">
                <X className="w-4 h-4" /> Clear all filters
              </button>
            )}
          </motion.div>
        )}

        {/* Active Filter Tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.category !== 'All' && (
              <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20">
                {filters.category}
                <button onClick={() => handleFilterChange('category', 'All')} className="ml-2 hover:text-white">×</button>
              </span>
            )}
            {filters.minRating && (
              <span className="badge bg-yellow-500/15 text-yellow-400 border border-yellow-500/20">
                ⭐ {filters.minRating}+
                <button onClick={() => handleFilterChange('minRating', '')} className="ml-2 hover:text-white">×</button>
              </span>
            )}
          </div>
        )}

        {/* Services Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <ServiceCardSkeleton key={i} />)}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="text-xl font-bold text-white mb-2">No services found</h3>
            <p className="text-white/40 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => <ServiceCard key={s._id} service={s} index={i} />)}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setFilters((prev) => ({ ...prev, page: i + 1 }))}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                  filters.page === i + 1
                    ? 'bg-brand-500 text-white'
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
