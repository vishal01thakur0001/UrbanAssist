const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 1000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    priceType: {
      type: String,
      enum: ['hourly', 'fixed', 'daily'],
      default: 'hourly',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Plumbing',
        'Electrical',
        'Tutoring',
        'Cleaning',
        'Carpentry',
        'Painting',
        'Gardening',
        'Security',
        'IT Support',
        'Other',
      ],
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    image: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: [String],
  },
  { timestamps: true }
);

// Text index for search
ServiceSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Service', ServiceSchema);
