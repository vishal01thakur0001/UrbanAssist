import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}! 👋`);
      // Route to correct dashboard
      if (data.user.role === 'admin') navigate('/admin', { replace: true });
      else if (data.user.role === 'provider') navigate('/provider', { replace: true });
      else navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Quick demo login
  const demoLogin = async (role) => {
    const demos = {
      user:     { email: 'user@demo.com',     password: 'demo123' },
      provider: { email: 'provider@demo.com', password: 'demo123' },
      admin:    { email: 'admin@demo.com',    password: 'demo123' },
    };
    setForm(demos[role]);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-dark-800 to-dark-900 items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 to-purple-600/10" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="relative text-center px-12">
          <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow-lg">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl font-black text-white mb-4 leading-tight">Welcome Back to<br /><span className="text-brand-400">UrbanAssist</span></h2>
          <p className="text-white/40 text-lg">Your trusted local services marketplace</p>
          <div className="mt-10 space-y-4">
            {['🔧 Verified Local Providers', '⭐ Rated & Reviewed Services', '🔒 Secure Payments', '📍 Services Near You'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-white/60 text-sm">
                <div className="w-6 h-6 bg-brand-500/20 rounded-full flex items-center justify-center text-xs">{item[0]}</div>
                {item.slice(2)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg">Urban<span className="text-brand-400">Assist</span></span>
          </div>

          <h1 className="text-3xl font-black text-white mb-2">Sign In</h1>
          <p className="text-white/40 mb-8">
            Don't have an account? <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">Register</Link>
          </p>

          {/* Demo Login Buttons */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {['user', 'provider', 'admin'].map((role) => (
              <button key={role} onClick={() => demoLogin(role)}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-white/60 hover:text-white transition-all capitalize">
                Demo {role}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-xs">or sign in manually</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">Email Address</label>
              <input
                id="email" type="email" required autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input
                  id="password" type={showPw ? 'text' : 'password'} required
                  placeholder="Enter password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input pr-12"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full h-12 font-bold text-base">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
