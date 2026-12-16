const mongoose = require('mongoose');

const Review = require('../models/Review');
const Booking = require('../models/Booking');

const populateReview = query => query
    .populate('userId', 'fullname')
    .populate('courtId', 'code name sportType');

// GET - Danh sách đánh giá
exports.getReviews = async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.courtId) {
            filter.courtId = String(req.query.courtId);
        }

        if (req.query.rating !== undefined) {
            const rating = Number(req.query.rating);

            if (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Điểm đánh giá phải từ 1 đến 5'
                });
            }

            filter.rating = rating;
        }

        if (req.query.mine === 'true') {
            filter.userId = req.user._id;
        }

        const data = await populateReview(
            Review.find(filter)
        ).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        next(error);
    }
};

// GET - Chi tiết đánh giá
exports.getReviewById = async (req, res, next) => {
    try {
        const data = await populateReview(
            Review.findById(req.params.id)
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        next(error);
    }
};

// POST - Thêm đánh giá
exports.createReview = async (req, res, next) => {
    try {
        const {
            bookingId,
            rating,
            comment
        } = req.body;

        if (
            !mongoose.isValidObjectId(bookingId) ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: 'ID lịch đặt hoặc số sao không hợp lệ'
            });
        }

        if (
            comment !== undefined &&
            typeof comment !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Nội dung đánh giá không hợp lệ'
            });
        }

        const booking = await Booking.findById(
            bookingId
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy lịch đặt'
            });
        }

        if (
            String(booking.userId) !==
            String(req.user._id)
        ) {
            return res.status(403).json({
                success: false,
                message: 'Không được đánh giá lịch đặt của người khác'
            });
        }

        if (
            booking.status !== 'completed' ||
            booking.customerConfirmed !== true
        ) {
            return res.status(400).json({
                success: false,
                message: 'Bạn cần sử dụng và xác nhận sử dụng sân trước khi đánh giá'
            });
        }

        const existingReview = await Review.findOne({
            bookingId
        });

        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: 'Lịch đặt này đã được đánh giá'
            });
        }

        const data = await Review.create({
            userId: req.user._id,
            courtId: booking.courtId,
            bookingId: booking._id,
            rating,
            comment: comment || ''
        });

        res.status(201).json({
            success: true,
            message: 'Đánh giá sân thành công',
            data
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Lịch đặt này đã được đánh giá'
            });
        }

        next(error);
    }
};

// PUT - Sửa đánh giá
exports.updateReview = async (req, res, next) => {
    try {
        const data = await Review.findById(
            req.params.id
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        if (
            String(data.userId) !==
            String(req.user._id)
        ) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền sửa đánh giá này'
            });
        }

        const { rating, comment } = req.body;

        if (rating !== undefined) {
            if (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Điểm đánh giá phải từ 1 đến 5'
                });
            }

            data.rating = rating;
        }

        if (comment !== undefined) {
            if (typeof comment !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Nội dung không hợp lệ'
                });
            }

            data.comment = comment.trim();
        }

        await data.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật đánh giá thành công',
            data
        });

    } catch (error) {
        next(error);
    }
};

// DELETE - Xóa đánh giá
exports.deleteReview = async (req, res, next) => {
    try {
        const data = await Review.findById(
            req.params.id
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        if (
            req.user.role !== 'admin' &&
            String(data.userId) !==
            String(req.user._id)
        ) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền xóa đánh giá này'
            });
        }

        await data.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa đánh giá thành công'
        });

    } catch (error) {
        next(error);
    }
};
