
const Review = require('../models/Review');
const Booking = require('../models/Booking');

// Lấy danh sách đánh giá
const getReviews = async (req, res) => {
  try {
    const filter = {};

    if (req.query.venueId) {
      filter.venueId = req.query.venueId;
    }

    const reviews = await Review.find(filter)
      .populate('userId', 'fullname')
      .populate('venueId', 'name type')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách đánh giá!',
      error: error.message
    });
  }
};

// Thêm đánh giá
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn đơn đặt sân và số sao đánh giá!'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Số sao phải từ 1 đến 5!'
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user._id,
      status: 'completed'
    });

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: 'Chỉ được đánh giá đơn đã hoàn thành của bạn!'
      });
    }

    const existingReview = await Review.findOne({ bookingId });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: 'Đơn đặt sân này đã được đánh giá!'
      });
    }

    const review = await Review.create({
      userId: req.user._id,
      venueId: booking.venueId,
      bookingId,
      rating,
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Đánh giá sân thành công!',
      review
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể tạo đánh giá!',
      error: error.message
    });
  }
};

// Xóa đánh giá
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá!'
      });
    }

    if (
      req.user.role !== 'admin' &&
      review.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa đánh giá này!'
      });
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Xóa đánh giá thành công!'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể xóa đánh giá!',
      error: error.message
    });
  }
};

module.exports = {
  getReviews,
  createReview,
  deleteReview
};
