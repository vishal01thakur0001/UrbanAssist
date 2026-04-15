const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Notification = require('../models/Notification');

// @desc    Create a booking
// @route   POST /api/bookings
// @access  Private/User
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, date, timeSlot, notes, address } = req.body;

    // Validate service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      serviceId,
      providerId: service.providerId,
      date,
      timeSlot,
      notes,
      address,
      totalPrice: service.price,
    });

    await booking.populate([
      { path: 'serviceId', select: 'title category price' },
      { path: 'userId', select: 'name email' },
    ]);

    const notifMessage = `New booking for ${service.title} on ${new Date(date).toLocaleDateString()} at ${timeSlot}.`;
    
    const notification = await Notification.create({
      userId: service.providerId,
      title: 'New Booking Received!',
      message: notifMessage,
      relatedId: booking._id
    });

    const providerSocketId = req.connectedUsers.get(service.providerId.toString());
    if (providerSocketId) {
      req.io.to(providerSocketId).emit('new_notification', notification);
    }

    res.status(201).json({ success: true, message: 'Booking created successfully', booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings (user sees own, provider sees their service bookings, admin sees all)
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'user') {
      query.userId = req.user._id;
    } else if (req.user.role === 'provider') {
      query.providerId = req.user._id;
    }
    // Admin sees all bookings

    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone')
      .populate('serviceId', 'title category price image')
      .populate('providerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('serviceId', 'title category price image description')
      .populate('providerId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check ownership
    const isOwner =
      booking.userId._id.toString() === req.user._id.toString() ||
      booking.providerId._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Provider can accept/reject/complete; user can cancel
    const isProvider = booking.providerId.toString() === req.user._id.toString();
    const isUser = booking.userId.toString() === req.user._id.toString();

    if (req.user.role === 'user' && status !== 'cancelled') {
      return res.status(403).json({ success: false, message: 'Users can only cancel bookings' });
    }

    if (req.user.role === 'provider' && !isProvider) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({ success: true, message: `Booking ${status}`, booking });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getBookings, getBooking, updateBookingStatus };
