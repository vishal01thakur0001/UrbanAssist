const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllUsers, updateUserRole, getAnalytics, getProviders, getProviderProfile } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// Public provider routes (no auth needed)
router.get('/providers', getProviders);
router.get('/providers/:id', getProviderProfile);


router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/', protect, authorize('admin'), getAllUsers);
router.put('/:id/role', protect, authorize('admin'), updateUserRole);

module.exports = router;
