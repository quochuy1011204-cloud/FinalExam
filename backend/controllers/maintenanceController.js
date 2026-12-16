const mongoose = require('mongoose');
const Maintenance = require('../models/Maintenance');
const Court = require('../models/Court');
const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');

// Kiểm tra dữ liệu bảo dưỡng
const validateMaintenance = async (
    courtId,
    startDate,
    endDate,
    excludeId
) => {
    if (!mongoose.isValidObjectId(courtId)) {
        return 'ID sân không hợp lệ';
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
    ) {
        return 'Thời gian bảo dưỡng không hợp lệ';
    }

    const court = await Court.findById(courtId);

    if (!court) {
        return 'Không tìm thấy sân thể thao';
    }

    const filter = {
        courtId,
        status: {
            $in: ['scheduled', 'processing']
        },
        startDate: { $lt: end },
        endDate: { $gt: start }
    };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    const existing = await Maintenance.exists(filter);

    if (existing) {
        return 'Sân đã có lịch bảo dưỡng trùng thời gian';
    }

    // Kiểm tra lịch đặt sân
    const bookings = await Booking.find({
        courtId,
        status: { $in: ['pending', 'confirmed'] },
        isReserved: true
    });

    for (const booking of bookings) {
        const slot = await TimeSlot.findById(
            booking.timeSlotId
        );

        if (!slot) continue;

        const bookingStart = new Date(
            `${booking.bookingDate}T${slot.startTime}:00+07:00`
        );

        const bookingEnd = new Date(
            `${booking.bookingDate}T${slot.endTime}:00+07:00`
        );

        if (bookingStart < end && bookingEnd > start) {
            return 'Sân đã có khách đặt trong thời gian bảo dưỡng';
        }
    }

    return null;
};

// GET - Danh sách bảo dưỡng
exports.getMaintenances = async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.courtId) {
            filter.courtId = String(req.query.courtId);
        }

        if (req.query.status) {
            filter.status = String(req.query.status);
        }

        const data = await Maintenance.find(filter)
            .populate('courtId', 'code name sportType')
            .sort({ startDate: -1 });

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        next(error);
    }
};

// GET - Chi tiết bảo dưỡng
exports.getMaintenanceById = async (req, res, next) => {
    try {
        const data = await Maintenance.findById(req.params.id)
            .populate('courtId', 'code name sportType');

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy lịch bảo dưỡng'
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

// POST - Tạo lịch bảo dưỡng
exports.createMaintenance = async (req, res, next) => {
    try {
        const {
            courtId,
            startDate,
            endDate,
            reason,
            cost,
            note
        } = req.body;

        if (
            !courtId ||
            !startDate ||
            !endDate ||
            typeof reason !== 'string' ||
            !reason.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin'
            });
        }

        const error = await validateMaintenance(
            courtId,
            startDate,
            endDate
        );

        if (error) {
            return res.status(409).json({
                success: false,
                message: error
            });
        }

        const data = await Maintenance.create({
            courtId,
            startDate,
            endDate,
            reason,
            cost: cost ?? 0,
            note: note ?? '',
            status: 'scheduled'
        });

        res.status(201).json({
            success: true,
            message: 'Tạo lịch bảo dưỡng thành công',
            data
        });

    } catch (error) {
        next(error);
    }
};

// PUT - Cập nhật lịch bảo dưỡng
exports.updateMaintenance = async (req, res, next) => {
    try {
        const data = await Maintenance.findById(
            req.params.id
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy lịch bảo dưỡng'
            });
        }

        if (['completed', 'cancelled'].includes(data.status)) {
            return res.status(400).json({
                success: false,
                message: 'Không thể sửa lịch đã kết thúc hoặc đã hủy'
            });
        }

        const fields = [
            'courtId',
            'startDate',
            'endDate',
            'reason',
            'cost',
            'note',
            'status'
        ];

        for (const field of fields) {
            if (req.body[field] !== undefined) {
                data[field] = req.body[field];
            }
        }

        await data.validate();

        if (['scheduled', 'processing'].includes(data.status)) {
            const error = await validateMaintenance(
                data.courtId,
                data.startDate,
                data.endDate,
                data._id
            );

            if (error) {
                return res.status(409).json({
                    success: false,
                    message: error
                });
            }
        }

        await data.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật bảo dưỡng thành công',
            data
        });

    } catch (error) {
        next(error);
    }
};

// DELETE - Xóa lịch bảo dưỡng
exports.deleteMaintenance = async (req, res, next) => {
    try {
        const data = await Maintenance.findById(
            req.params.id
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy lịch bảo dưỡng'
            });
        }

        if (data.status !== 'scheduled') {
            return res.status(400).json({
                success: false,
                message: 'Chỉ được xóa lịch chưa thực hiện'
            });
        }

        await data.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa lịch bảo dưỡng thành công'
        });

    } catch (error) {
        next(error);
    }
};
