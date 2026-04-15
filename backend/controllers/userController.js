const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Review = require('../models/Review');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address, avatar },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin analytics overview
// @route   GET /api/users/analytics
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalProviders, totalBookings, totalServices] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      Service.countDocuments(),
    ]);

    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('userId', 'name email')
      .populate('serviceId', 'title category');

    const bookingStats = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryStats = await Service.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        totalProviders,
        totalBookings,
        totalServices,
        bookingStats,
        categoryStats,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all providers (public)
// @route   GET /api/users/providers
// @access  Public
const getProviders = async (req, res, next) => {
  try {
    const { search, category, sort = 'rating', page = 1, limit = 12 } = req.query;

    // Build base provider query
    const providerIds = await Service.distinct('providerId', {
      isActive: true,
      ...(category && category !== 'All' && { category }),
      ...(search && { $text: { $search: search } }),
    });

    // Aggregate per-provider stats from their services
    const providerStats = await Service.aggregate([
      { $match: { isActive: true, providerId: { $in: providerIds } } },
      {
        $group: {
          _id: '$providerId',
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: '$reviewCount' },
          serviceCount: { $sum: 1 },
          categories: { $addToSet: '$category' },
          minPrice: { $min: '$price' },
        },
      },
    ]);

    const statsMap = {};
    providerStats.forEach((s) => { statsMap[s._id.toString()] = s; });

    // Sort provider IDs by stat
    let sortedIds = providerIds;
    if (sort === 'rating') {
      sortedIds = providerIds.sort((a, b) => {
        const ra = statsMap[a.toString()]?.avgRating || 0;
        const rb = statsMap[b.toString()]?.avgRating || 0;
        return rb - ra;
      });
    } else if (sort === 'reviews') {
      sortedIds = providerIds.sort((a, b) => {
        const ra = statsMap[a.toString()]?.totalReviews || 0;
        const rb = statsMap[b.toString()]?.totalReviews || 0;
        return rb - ra;
      });
    } else if (sort === 'services') {
      sortedIds = providerIds.sort((a, b) => {
        const ra = statsMap[a.toString()]?.serviceCount || 0;
        const rb = statsMap[b.toString()]?.serviceCount || 0;
        return rb - ra;
      });
    }

    const total = sortedIds.length;
    const skip = (Number(page) - 1) * Number(limit);
    const pagedIds = sortedIds.slice(skip, skip + Number(limit));

    const users = await User.find({ _id: { $in: pagedIds }, role: 'provider', isActive: true })
      .select('name avatar phone address createdAt');

    // Merge stats into each user object
    const providers = users.map((u) => {
      const stats = statsMap[u._id.toString()] || {};
      return {
        _id: u._id,
        name: u.name,
        avatar: u.avatar,
        phone: u.phone,
        address: u.address,
        joinedAt: u.createdAt,
        avgRating: parseFloat((stats.avgRating || 0).toFixed(1)),
        totalReviews: stats.totalReviews || 0,
        serviceCount: stats.serviceCount || 0,
        categories: stats.categories || [],
        minPrice: stats.minPrice || 0,
      };
    });

    // Re-sort according to original sorted order
    providers.sort((a, b) => {
      const ia = pagedIds.findIndex((id) => id.toString() === a._id.toString());
      const ib = pagedIds.findIndex((id) => id.toString() === b._id.toString());
      return ia - ib;
    });

    res.status(200).json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      providers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single provider public profile
// @route   GET /api/users/providers/:id
// @access  Public
const getProviderProfile = async (req, res, next) => {
  try {
    const provider = await User.findOne({ _id: req.params.id, role: 'provider', isActive: true })
      .select('name avatar phone address createdAt');

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    // Get all active services by this provider
    const services = await Service.find({ providerId: provider._id, isActive: true })
      .sort({ rating: -1, createdAt: -1 });

    // Aggregate stats
    const stats = await Service.aggregate([
      { $match: { providerId: provider._id, isActive: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: '$reviewCount' },
          serviceCount: { $sum: 1 },
          categories: { $addToSet: '$category' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
    ]);

    const s = stats[0] || {};

    // Completed bookings count
    const completedBookings = await Booking.countDocuments({
      providerId: provider._id,
      status: 'completed',
    });

    // Recent reviews across all their services (last 5)
    const recentReviews = await Review.find({ serviceId: { $in: services.map((sv) => sv._id) } })
      .populate('userId', 'name avatar')
      .populate('serviceId', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      provider: {
        _id: provider._id,
        name: provider.name,
        avatar: provider.avatar,
        phone: provider.phone,
        address: provider.address,
        joinedAt: provider.createdAt,
        avgRating: parseFloat((s.avgRating || 0).toFixed(1)),
        totalReviews: s.totalReviews || 0,
        serviceCount: s.serviceCount || 0,
        categories: s.categories || [],
        minPrice: s.minPrice || 0,
        maxPrice: s.maxPrice || 0,
        completedBookings,
      },
      services,
      recentReviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getAllUsers, updateUserRole, getAnalytics, getProviders, getProviderProfile };
