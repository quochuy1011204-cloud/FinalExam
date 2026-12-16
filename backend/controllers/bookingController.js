
const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');

// Lấy danh sách đặt sân
const getBookings = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    } else if (req.query.userId) {
      filter.userId = req.query.userId;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'fullname email phone')
      .populate('venueId', 'name type address')
      .populate('timeSlotId');

    res.status(200).json({
      success: true,
      total: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách đặt sân!',
      error: error.message
    });
  }
};

// Lấy chi tiết đặt sân
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'fullname email phone')
      .populate('venueId', 'name type address')
      .populate('timeSlotId');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn đặt sân!'
      });
    }

    if (
      req.user.role !== 'admin' &&
      (!booking.userId ||
        booking.userId._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem đơn này!'
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'ID đặt sân không hợp lệ!'
    });
  }
};

// Đặt sân
const createBooking = async (req, res) => {
  try {
    const { timeSlotId } = req.body;

    if (!timeSlotId) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn khung giờ!'
      });
    }

    const timeSlot = await TimeSlot.findOneAndUpdate(
      { _id: timeSlotId, status: 'available' },
      { $set: { status: 'booked' } },
      { new: true }
    );

    if (!timeSlot) {
      return res.status(409).json({
        success: false,
        message: 'Khung giờ không tồn tại hoặc đã được đặt!'
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      venueId: timeSlot.venueId,
      timeSlotId: timeSlot._id,
      totalPrice: timeSlot.price,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Đặt sân thành công, vui lòng chờ xác nhận!',
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể đặt sân!',
      error: error.message
    });
  }
};

// Xác nhận đặt sân (Admin)
const confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn đặt sân!'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ xác nhận đơn đang chờ xử lý!'
      });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'confirmed' } },
      { new: true, runValidators: false }
    );

    res.status(200).json({
      success: true,
      message: 'Xác nhận đặt sân thành công!',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể xác nhận đơn đặt sân!',
      error: error.message
    });
  }
};

// Hoàn thành đặt sân (Admin)
const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn đặt sân!'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ hoàn thành đơn đã xác nhận!'
      });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'completed' } },
      { new: true, runValidators: false }
    );

    res.status(200).json({
      success: true,
      message: 'Hoàn thành đơn đặt sân thành công!',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể hoàn thành đơn đặt sân!',
      error: error.message
    });
  }
};

// Hủy đặt sân
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn đặt sân!'
      });
    }

    if (
      req.user.role !== 'admin' &&
      booking.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đơn này!'
      });
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Đơn đặt sân không thể hủy!'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    if (booking.timeSlotId) {
      await TimeSlot.findByIdAndUpdate(
        booking.timeSlotId,
        { $set: { status: 'available' } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Hủy đặt sân thành công!',
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể hủy đặt sân!',
      error: error.message
    });
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  confirmBooking,
  completeBooking,
  cancelBooking
};
