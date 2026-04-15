const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { // Who receives the notification
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['booking', 'system'], default: 'booking' },
  relatedId: { // E.g., the Booking ID
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
