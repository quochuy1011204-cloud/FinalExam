const Court = require('../models/Court');
const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');
const Maintenance = require('../models/Maintenance');
const Review = require('../models/Review');

const allowedFields = [
    'code',
    'name',
    'sportType',
    'description',
    'location',
    'image',
    'capacity',
    'status'
];

const getCourtData = (body) => {
    const data = {};

    for (const field of allowedFields) {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    }

    return data;
};

// GET: Danh sách sân, tìm kiếm và lọc
exports.getCourts = async (req, res, next) => {
    try {
        const { search, sportType, status } = req.query;
        const filter = {};

        if (search) {
            const keyword = String(search).replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.$or = [
                { name: { $regex: keyword, $options: 'i' } },
                { code: { $regex: keyword, $options: 'i' } },
                { location: { $regex: keyword, $options: 'i' } }
            ];
        }

        if (sportType) {
            filter.sportType = String(sportType);
        }

        if (req.user.role === 'customer') {
            filter.status = 'active';
        } else if (status) {
            filter.status = String(status);
        }

        const courts = await Court.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: courts.length,
            data: courts
        });

    } catch (error) {
        next(error);
    }
};

// GET: Chi tiết sân
exports.getCourtById = async (req, res, next) => {
    try {
        const court = await Court.findById(req.params.id);

        if (!court ||
            (req.user.role === 'customer' &&
             court.status !== 'active')) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sân thể thao'
            });
        }

        res.status(200).json({
            success: true,
            data: court
        });

    } catch (error) {
        next(error);
    }
};

// POST: Thêm sân
exports.createCourt = async (req, res, next) => {
    try {
        const court = await Court.create(
            getCourtData(req.body)
        );

        res.status(201).json({
            success: true,
            message: 'Thêm sân thể thao thành công',
            data: court
        });

    } catch (error) {
        next(error);
    }
};

// PUT: Cập nhật sân
exports.updateCourt = async (req, res, next) => {
    try {
        const court = await Court.findById(req.params.id);

        if (!court) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sân thể thao'
            });
        }

        const data = getCourtData(req.body);

        if (data.status && data.status !== 'active') {
            const activeBooking = await Booking.exists({
                courtId: court._id,
                status: { $in: ['pending', 'confirmed'] }
            });

            if (activeBooking) {
                return res.status(409).json({
                    success: false,
                    message: 'Sân đang có lịch đặt chưa hoàn thành'
                });
            }
        }

        Object.assign(court, data);
        await court.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật sân thành công',
            data: court
        });

    } catch (error) {
        next(error);
    }
};

// DELETE: Xóa sân chưa có dữ liệu liên quan
exports.deleteCourt = async (req, res, next) => {
    try {
        const court = await Court.findById(req.params.id);

        if (!court) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sân thể thao'
            });
        }

        const relatedData = await Promise.all([
            Booking.exists({ courtId: court._id }),
            TimeSlot.exists({ courtId: court._id }),
            Maintenance.exists({ courtId: court._id }),
            Review.exists({ courtId: court._id })
        ]);

        if (relatedData.some(Boolean)) {
            return res.status(409).json({
                success: false,
                message: 'Sân đã có dữ liệu liên quan. Hãy chuyển sang trạng thái inactive'
            });
        }

        await court.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa sân thể thao thành công'
        });

    } catch (error) {
        next(error);
    }
};
