const express = require('express');

const {
    getBookings,
    getBookingById,
    createBooking,
    updateBooking,
    cancelBooking,
    updateStatus
} = require('../controllers/bookingController');

const {
    protect
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getBookings);

router.get('/:id', protect, getBookingById);

router.post('/', protect, createBooking);

router.put('/:id', protect, updateBooking);

router.delete('/:id', protect, cancelBooking);

router.patch('/:id/status', protect, updateStatus);

module.exports = router;
