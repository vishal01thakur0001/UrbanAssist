const Review = require('../models/Review');
const Booking = require('../models/Booking');

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private/User
const addReview = async (req, res, next) => {
  try {
    const { serviceId, rating, comment, bookingId } = req.body;

    // Optional: ensure user has a completed booking for this service
    const review = await Review.create({
      userId: req.user._id,
      serviceId,
      bookingId,
      rating,
      comment,
    });

    await review.populate('userId', 'name avatar');

    res.status(201).json({ success: true, message: 'Review submitted', review });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a service
// @route   GET /api/reviews/:serviceId
// @access  Public
const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ serviceId: req.params.serviceId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review (owner or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await review.deleteOne();
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { addReview, getReviews, deleteReview };
