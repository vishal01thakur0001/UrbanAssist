import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, FileText, ArrowLeft, CheckCircle } from 'lucide-react';
import { serviceAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/Skeletons';
import toast from 'react-hot-toast';

const TIME_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'];

export default function BookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ date: '', timeSlot: '', address: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    serviceAPI.getOne(id)
      .then(({ data }) => setService(data.service))
      .catch(() => { toast.error('Service not found'); navigate('/services'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!booking.date || !booking.timeSlot || !booking.address) {
      return toast.error('Please fill in all required fields');
    }
    setSubmitting(true);
    try {
      await bookingAPI.create({ serviceId: id, ...booking });
      setSuccess(true);
      toast.success('Booking confirmed! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!service) return null;

  // Success Screen
  if (success) {
    return (
      <div className="pt-24 pb-20 min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="card p-10 text-center max-w-md w-full"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-black text-white mb-3">Booking Confirmed!</h2>
          <p className="text-white/50 mb-2">Your booking for <strong className="text-white">{service.title}</strong> is submitted.</p>
          <p className="text-white/40 text-sm mb-8">The provider will review and confirm your booking shortly.</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate('/dashboard/bookings')} className="btn-primary">View My Bookings</button>
            <button onClick={() => navigate('/services')} className="btn-secondary">Browse More Services</button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Min date = today
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-black text-white mb-2">Book Service</h1>
          <p className="text-white/40 mb-8">Complete your booking for <span className="text-white">{service.title}</span></p>

          {/* Service Summary */}
          <div className="card p-5 flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-brand-500/20 rounded-xl flex items-center justify-center text-2xl shrink-0">
              {service.category === 'Plumbing' ? '🔧' : service.category === 'Electrical' ? '⚡' : '🛠️'}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white">{service.title}</h3>
              <p className="text-white/40 text-sm">{service.category} · {service.providerId?.name}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-black text-brand-400">₹{service.price}</div>
              <div className="text-white/30 text-xs">/{service.priceType || 'hr'}</div>
            </div>
          </div>

          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="card p-6 space-y-6">
            
            {/* Date */}
            <div>
              <label htmlFor="date" className="label flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-400" /> Booking Date *
              </label>
              <input
                id="date" type="date" required min={minDate}
                value={booking.date}
                onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                className="input"
              />
            </div>

            {/* Time Slot */}
            <div>
              <label className="label flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-400" /> Preferred Time *
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot} type="button"
                    onClick={() => setBooking({ ...booking, timeSlot: slot })}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-all border ${
                      booking.timeSlot === slot
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="label flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400" /> Service Address *
              </label>
              <textarea
                id="address" required rows={3}
                placeholder="Enter your complete address..."
                value={booking.address}
                onChange={(e) => setBooking({ ...booking, address: e.target.value })}
                className="input resize-none"
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="label flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-400" /> Additional Notes (Optional)
              </label>
              <textarea
                id="notes" rows={3}
                placeholder="Any specific requirements or instructions..."
                value={booking.notes}
                onChange={(e) => setBooking({ ...booking, notes: e.target.value })}
                className="input resize-none"
              />
            </div>

            {/* Total & Submit */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <div>
                <p className="text-white/40 text-sm">Estimated Total</p>
                <p className="text-2xl font-black text-white">₹{service.price}</p>
              </div>
              <button type="submit" disabled={submitting} className="btn-primary px-8 py-4 font-bold text-base">
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
