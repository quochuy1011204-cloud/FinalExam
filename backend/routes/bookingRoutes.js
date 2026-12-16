
const express = require('express');
const router = express.Router();

const {
  getBookings,
  getBookingById,
  createBooking,
  confirmBooking,
  completeBooking,
  cancelBooking
} = require('../controllers/bookingController');

const { protect, adminOnly } = require('../middleware/auth');

// Lấy danh sách đặt sân
router.get('/', protect, getBookings);

// Lấy chi tiết đặt sân
router.get('/:id', protect, getBookingById);

// Tạo đơn đặt sân
router.post('/', protect, createBooking);

// Admin xác nhận đơn
router.put('/:id/confirm', protect, adminOnly, confirmBooking);

// Admin hoàn thành đơn
router.put('/:id/complete', protect, adminOnly, completeBooking);

// Hủy đơn đặt sân
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
