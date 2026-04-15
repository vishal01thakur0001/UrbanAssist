import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';

export const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center px-4">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
      <p className="text-8xl font-black text-brand-500/30 mb-4">404</p>
      <h1 className="text-3xl font-black text-white mb-3">Page Not Found</h1>
      <p className="text-white/40 mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        <Home className="w-4 h-4" /> Go Home
      </Link>
    </motion.div>
  </div>
);

export const UnauthorizedPage = () => (
  <div className="min-h-screen flex items-center justify-center px-4">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <AlertTriangle className="w-10 h-10 text-red-400" />
      </div>
      <h1 className="text-3xl font-black text-white mb-3">Access Denied</h1>
      <p className="text-white/40 mb-8">You don't have permission to access this page.</p>
      <div className="flex gap-4 justify-center">
        <Link to="/" className="btn-secondary inline-flex items-center gap-2"><Home className="w-4 h-4" /> Home</Link>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    </motion.div>
  </div>
);
