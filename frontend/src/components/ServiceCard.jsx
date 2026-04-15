import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, Clock } from 'lucide-react';

// Category color/icon mapping
const CATEGORY_COLORS = {
  Plumbing:    'from-blue-500/20 to-cyan-500/20 text-blue-400',
  Electrical:  'from-yellow-500/20 to-orange-500/20 text-yellow-400',
  Tutoring:    'from-purple-500/20 to-pink-500/20 text-purple-400',
  Cleaning:    'from-green-500/20 to-emerald-500/20 text-green-400',
  Carpentry:   'from-amber-500/20 to-orange-500/20 text-amber-400',
  Painting:    'from-pink-500/20 to-rose-500/20 text-pink-400',
  Gardening:   'from-emerald-500/20 to-green-500/20 text-emerald-400',
  Security:    'from-red-500/20 to-rose-500/20 text-red-400',
  'IT Support':'from-indigo-500/20 to-brand-500/20 text-indigo-400',
  Other:       'from-gray-500/20 to-slate-500/20 text-gray-400',
};

const CATEGORY_EMOJIS = {
  Plumbing: '🔧', Electrical: '⚡', Tutoring: '📚', Cleaning: '🧹',
  Carpentry: '🪚', Painting: '🎨', Gardening: '🌿', Security: '🔒',
  'IT Support': '💻', Other: '⚙️',
};

export default function ServiceCard({ service, index = 0 }) {
  const colorClass = CATEGORY_COLORS[service.category] || CATEGORY_COLORS.Other;
  const emoji = CATEGORY_EMOJIS[service.category] || '⚙️';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/services/${service._id}`} className="block">
        <div className="card-hover group p-0 overflow-hidden">
          {/* Card Image / Banner */}
          <div className={`relative h-36 bg-gradient-to-br ${colorClass} flex items-center justify-center overflow-hidden`}>
            <span className="text-5xl group-hover:scale-110 transition-transform duration-300">{emoji}</span>
            <div className="absolute top-3 right-3">
              <span className="badge bg-black/30 text-white/80 text-[11px] backdrop-blur-sm">
                {service.category}
              </span>
            </div>
            {service.rating > 0 && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/30 backdrop-blur-sm rounded-full px-2.5 py-1">
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <span className="text-xs font-bold text-white">{service.rating}</span>
                <span className="text-[10px] text-white/50">({service.reviewCount})</span>
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="p-5">
            <h3 className="font-bold text-white text-base mb-1.5 line-clamp-1 group-hover:text-brand-400 transition-colors">
              {service.title}
            </h3>
            <p className="text-white/40 text-sm line-clamp-2 mb-4 leading-relaxed">
              {service.description}
            </p>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-brand-400 font-bold text-lg">₹{service.price}</span>
                <span className="text-white/30 text-xs ml-1">/{service.priceType || 'hr'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/40 text-xs">
                <div className="w-5 h-5 bg-brand-500/20 rounded-full flex items-center justify-center text-brand-400 font-bold text-[10px]">
                  {service.providerId?.name?.charAt(0) || 'P'}
                </div>
                <span className="truncate max-w-[80px]">{service.providerId?.name || 'Provider'}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
