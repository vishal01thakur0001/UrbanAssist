import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, MapPin, Phone, Mail, CheckCircle, ArrowLeft, MessageSquare } from 'lucide-react';
import { serviceAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader, Skeleton } from '../components/Skeletons';
import toast from 'react-hot-toast';

const CATEGORY_EMOJIS = {
  Plumbing: '🔧', Electrical: '⚡', Tutoring: '📚', Cleaning: '🧹',
  Carpentry: '🪚', Painting: '🎨', Gardening: '🌿', Security: '🔒',
  'IT Support': '💻', Other: '⚙️',
};

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [svcRes, revRes] = await Promise.all([
          serviceAPI.getOne(id),
          reviewAPI.getByService(id),
        ]);
        setService(svcRes.data.service);
        setReviews(revRes.data.reviews || []);
      } catch {
        toast.error('Service not found');
        navigate('/services');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      const { data } = await reviewAPI.add({ serviceId: id, rating: reviewRating, comment: reviewText });
      setReviews((prev) => [data.review, ...prev]);
      setReviewText('');
      setReviewRating(5);
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!service) return null;

  const emoji = CATEGORY_EMOJIS[service.category] || '⚙️';

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Services
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Service Header Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
              <div className="h-48 bg-gradient-to-br from-brand-600/30 to-purple-600/20 flex items-center justify-center">
                <span className="text-8xl">{emoji}</span>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <div>
                    <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20 mb-3">{service.category}</span>
                    <h1 className="text-2xl md:text-3xl font-black text-white">{service.title}</h1>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-3xl font-black text-brand-400">₹{service.price}</div>
                    <div className="text-white/30 text-sm">per {service.priceType || 'hour'}</div>
                  </div>
                </div>

                {service.rating > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`w-4 h-4 ${s <= Math.round(service.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`} />
                      ))}
                    </div>
                    <span className="font-bold text-white">{service.rating}</span>
                    <span className="text-white/40 text-sm">({service.reviewCount} reviews)</span>
                  </div>
                )}

                <p className="text-white/60 leading-relaxed">{service.description}</p>

                {service.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {service.tags.map((tag) => (
                      <span key={tag} className="badge bg-white/5 text-white/50 border border-white/10">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Reviews Section */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-brand-400" /> Customer Reviews
              </h2>

              {/* Add Review */}
              {user && user.role === 'user' && (
                <form onSubmit={handleReviewSubmit} className="bg-dark-800 rounded-xl p-5 mb-6 border border-white/5">
                  <h3 className="text-sm font-semibold text-white/70 mb-4">Write a Review</h3>
                  <div className="flex gap-2 mb-4">
                    {[1,2,3,4,5].map((r) => (
                      <button key={r} type="button" onClick={() => setReviewRating(r)}>
                        <Star className={`w-7 h-7 transition-colors ${r <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20 hover:text-yellow-400/50'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share your experience..."
                    rows={3}
                    required
                    className="input resize-none mb-3"
                  />
                  <button type="submit" disabled={submitting} className="btn-primary text-sm px-5 py-2.5">
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-8">No reviews yet. Be the first!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r._id} className="border-b border-white/5 pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-sm font-bold">
                          {r.userId?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{r.userId?.name || 'User'}</p>
                          <div className="flex">
                            {[1,2,3,4,5].map((s) => (
                              <Star key={s} className={`w-3 h-3 ${s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`} />
                            ))}
                          </div>
                        </div>
                        <span className="ml-auto text-white/30 text-xs">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-white/60 text-sm pl-11">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Book Now */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="card p-6">
              <h3 className="font-bold text-white text-lg mb-1">Ready to book?</h3>
              <p className="text-white/40 text-sm mb-5">Secure your slot with this provider now.</p>
              <Link
                to={user ? `/book/${service._id}` : '/login'}
                className="btn-primary w-full text-center block font-bold"
              >
                {user ? 'Book This Service' : 'Sign in to Book'}
              </Link>
              {!user && <p className="text-white/30 text-xs text-center mt-3">You need an account to make a booking</p>}
            </motion.div>

            {/* Provider Info */}
            {service.providerId && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card p-6">
                <h3 className="font-bold text-white text-base mb-4">About the Provider</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-brand-500 flex items-center justify-center text-lg font-black">
                    {service.providerId.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{service.providerId.name}</p>
                    <p className="text-white/40 text-xs">Service Provider</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  {service.providerId.email && (
                    <div className="flex items-center gap-3 text-white/50">
                      <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                      <span className="truncate">{service.providerId.email}</span>
                    </div>
                  )}
                  {service.providerId.phone && (
                    <div className="flex items-center gap-3 text-white/50">
                      <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                      <span>{service.providerId.phone}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Location */}
            {service.location && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="card p-5">
                <div className="flex items-center gap-2 text-white/60">
                  <MapPin className="w-4 h-4 text-brand-400" />
                  <span className="text-sm">{service.location}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
