import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Star, Shield, Clock, Users, CheckCircle } from 'lucide-react';
import { serviceAPI } from '../services/api';
import ServiceCard from '../components/ServiceCard';
import { ServiceCardSkeleton } from '../components/Skeletons';

const CATEGORIES = [
  { name: 'All', emoji: '✨' },
  { name: 'Plumbing', emoji: '🔧' },
  { name: 'Electrical', emoji: '⚡' },
  { name: 'Tutoring', emoji: '📚' },
  { name: 'Cleaning', emoji: '🧹' },
  { name: 'Carpentry', emoji: '🪚' },
  { name: 'Painting', emoji: '🎨' },
  { name: 'Gardening', emoji: '🌿' },
  { name: 'IT Support', emoji: '💻' },
];

const STATS = [
  { icon: Users, value: '10,000+', label: 'Happy Customers' },
  { icon: Shield, value: '500+', label: 'Verified Providers' },
  { icon: Star, value: '4.8/5', label: 'Average Rating' },
  { icon: CheckCircle, value: '50,000+', label: 'Jobs Completed' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Search', desc: 'Browse verified service providers in your category.' },
  { step: '02', title: 'Book', desc: 'Select your date, time, and confirm your booking.' },
  { step: '03', title: 'Done', desc: 'Service provider shows up and gets the job done.' },
];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await serviceAPI.getAll({ limit: 6, sort: 'rating' });
        setServices(data.services || []);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    window.location.href = `/services?search=${search}`;
  };

  return (
    <div className="pt-16">
      {/* ── Hero Section ────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center w-full">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20 mb-6 inline-flex">
              <Star className="w-3 h-3 mr-1.5 fill-brand-400" /> Trusted by 10,000+ users
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-tight mb-6 tracking-tighter"
          >
            Find the Right<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-purple-400">
              Local Expert
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Book verified plumbers, electricians, tutors, cleaners and more — all in one place. Fast, reliable, and affordable.
          </motion.p>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto mb-10"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="text"
                placeholder="Search for a service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-12 h-14 rounded-2xl text-base"
              />
            </div>
            <button type="submit" className="btn-primary h-14 px-8 rounded-2xl font-bold text-base flex items-center gap-2">
              Search <ArrowRight className="w-5 h-5" />
            </button>
          </motion.form>

          {/* Category Pills */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-2 justify-center"
          >
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/services?category=${cat.name}`}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                  activeCategory === cat.name
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
                onClick={() => setActiveCategory(cat.name)}
              >
                <span>{cat.emoji}</span> {cat.name}
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────── */}
      <section className="py-12 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="card p-6 text-center hover:border-brand-500/20 transition-colors"
            >
              <stat.icon className="w-6 h-6 text-brand-400 mx-auto mb-3" />
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-white/40 text-sm mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Featured Services ───────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Top Rated Services</h2>
              <p className="section-subtitle">Handpicked providers with excellent reviews</p>
            </div>
            <Link to="/services" className="btn-secondary text-sm hidden sm:flex items-center gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <ServiceCardSkeleton key={i} />)
              : services.map((s, i) => <ServiceCard key={s._id} service={s} index={i} />)
            }
          </div>

          <div className="text-center mt-10 sm:hidden">
            <Link to="/services" className="btn-secondary inline-flex items-center gap-2">
              View All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it Works ────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="section-title">How UrbanAssist Works</h2>
            <p className="section-subtitle">Book a service in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-brand-500/0 via-brand-500/40 to-brand-500/0" />
            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={step.step} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="card p-8 text-center hover:border-brand-500/20 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto mb-5">
                  <span className="text-2xl font-black text-brand-400">{step.step}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-white/40 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 to-purple-600/10 pointer-events-none" />
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-4xl font-black text-white mb-4">Ready to Get Started?</h2>
              <p className="text-white/50 text-lg mb-8">Join thousands of happy customers and providers on UrbanAssist.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="btn-primary px-8 py-4 text-base font-bold">Find a Service</Link>
                <Link to="/register?role=provider" className="btn-secondary px-8 py-4 text-base">Become a Provider</Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
