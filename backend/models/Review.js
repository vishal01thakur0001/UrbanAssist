const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Comment is required'],
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Prevent duplicate reviews per user per service
ReviewSchema.index({ userId: 1, serviceId: 1 }, { unique: true });

// Static method to recalculate service average rating
ReviewSchema.statics.calcAverageRating = async function (serviceId) {
  const stats = await this.aggregate([
    { $match: { serviceId } },
    {
      $group: {
        _id: '$serviceId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model('Service').findByIdAndUpdate(serviceId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    });
  } else {
    await mongoose.model('Service').findByIdAndUpdate(serviceId, {
      rating: 0,
      reviewCount: 0,
    });
  }
};

// Recalculate after save
ReviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.serviceId);
});

module.exports = mongoose.model('Review', ReviewSchema);
