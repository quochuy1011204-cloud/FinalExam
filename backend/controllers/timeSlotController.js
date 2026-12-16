const Court = require('../models/Court');
const TimeSlot = require('../models/TimeSlot');
const Booking = require('../models/Booking');
const Maintenance = require('../models/Maintenance');

const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;

// Kiểm tra khung giờ chồng lấn
const checkOverlap = async (courtId, startTime, endTime, id) => {
    const filter = {
        courtId,
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
    };

    if (id) {
        filter._id = { $ne: id };
    }

    return TimeSlot.exists(filter);
};

// Danh sách khung giờ
exports.getTimeSlots = async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.courtId) {
            filter.courtId = String(req.query.courtId);
        }

        if (req.user.role === 'customer') {
            filter.active = true;

            const courts = await Court.find({
                status: 'active'
            }).select('_id');

            const ids = courts.map(c => c._id);

            filter.$and = [
                { courtId: { $in: ids } }
            ];
        }

        const slots = await TimeSlot.find(filter)
            .populate('courtId', 'code name sportType')
            .sort({ startTime: 1 });

        res.json({
            success: true,
            count: slots.length,
            data: slots
        });
    } catch (error) {
        next(error);
    }
};

// Chi tiết khung giờ
exports.getTimeSlotById = async (req, res, next) => {
    try {
        const slot = await TimeSlot.findById(req.params.id)
            .populate('courtId', 'code name status');

        if (!slot || (
            req.user.role === 'customer' &&
            (!slot.active ||
             slot.courtId?.status !== 'active')
        )) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khung giờ'
            });
        }

        res.json({
            success: true,
            data: slot
        });
    } catch (error) {
        next(error);
    }
};

// Thêm khung giờ
exports.createTimeSlot = async (req, res, next) => {
    try {
        const { courtId, startTime, endTime, price } = req.body;

        if (
            !courtId ||
            typeof startTime !== 'string' ||
            typeof endTime !== 'string' ||
            !validTime.test(startTime) ||
            !validTime.test(endTime) ||
            startTime >= endTime ||
            typeof price !== 'number' ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thông tin khung giờ hoặc giá không hợp lệ'
            });
        }

        const court = await Court.findById(courtId);

        if (!court) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sân'
            });
        }

        if (await checkOverlap(courtId, startTime, endTime)) {
            return res.status(409).json({
                success: false,
                message: 'Khung giờ bị trùng hoặc chồng lấn'
            });
        }

        const slot = await TimeSlot.create({
            courtId,
            startTime,
            endTime,
            price,
            active: true
        });

        res.status(201).json({
            success: true,
            message: 'Thêm khung giờ thành công',
            data: slot
        });
    } catch (error) {
        next(error);
    }
};

// Cập nhật khung giờ
exports.updateTimeSlot = async (req, res, next) => {
    try {
        const slot = await TimeSlot.findById(req.params.id);

        if (!slot) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khung giờ'
            });
        }

        const fields = [
            'startTime', 'endTime', 'price', 'active'
        ];

        for (const field of fields) {
            if (req.body[field] !== undefined) {
                slot[field] = req.body[field];
            }
        }

        await slot.validate();

        const hasBooking = await Booking.exists({
            timeSlotId: slot._id
        });

        if (hasBooking && (
            slot.isModified('startTime') ||
            slot.isModified('endTime')
        )) {
            return res.status(409).json({
                success: false,
                message: 'Không thể đổi giờ khi đã có lịch đặt'
            });
        }

        if (await checkOverlap(
            slot.courtId,
            slot.startTime,
            slot.endTime,
            slot._id
        )) {
            return res.status(409).json({
                success: false,
                message: 'Khung giờ bị chồng lấn'
            });
        }

        await slot.save();

        res.json({
            success: true,
            message: 'Cập nhật khung giờ thành công',
            data: slot
        });
    } catch (error) {
        next(error);
    }
};

// Xóa khung giờ
exports.deleteTimeSlot = async (req, res, next) => {
    try {
        const slot = await TimeSlot.findById(req.params.id);

        if (!slot) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khung giờ'
            });
        }

        const booking = await Booking.exists({
            timeSlotId: slot._id
        });

        if (booking) {
            return res.status(409).json({
                success: false,
                message: 'Khung giờ đã có lịch đặt'
            });
        }

        await slot.deleteOne();

        res.json({
            success: true,
            message: 'Xóa khung giờ thành công'
        });
    } catch (error) {
        next(error);
    }
};

// Kiểm tra sân trống theo ngày
exports.getAvailability = async (req, res, next) => {
    try {
        const { date } = req.query;

        if (
            typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày phải có định dạng YYYY-MM-DD'
            });
        }

        const day = new Date(date + 'T00:00:00Z');

        if (
            Number.isNaN(day.getTime()) ||
            day.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày không hợp lệ'
            });
        }

        const court = await Court.findById(req.params.id);

        if (!court || court.status !== 'active') {
            return res.status(404).json({
                success: false,
                message: 'Sân không khả dụng'
            });
        }

        const slots = await TimeSlot.find({
            courtId: court._id,
            active: true
        }).sort({ startTime: 1 }).lean();

        const bookings = await Booking.find({
            courtId: court._id,
            bookingDate: date,
            isReserved: true
        }).lean();

        const maintenances = await Maintenance.find({
            courtId: court._id,
            status: { $in: ['scheduled', 'processing'] }
        }).lean();

        const reservedIds = new Set(
            bookings.map(b => String(b.timeSlotId))
        );

        const data = slots.map(slot => {
            const start = new Date(
                `${date}T${slot.startTime}:00+07:00`
            );

            const end = new Date(
                `${date}T${slot.endTime}:00+07:00`
            );

            const maintenance = maintenances.some(m =>
                m.startDate < end && m.endDate > start
            );

            let status = 'available';

            if (maintenance) {
                status = 'maintenance';
            } else if (reservedIds.has(String(slot._id))) {
                status = 'booked';
            } else if (start <= new Date()) {
                status = 'expired';
            }

            return {
                ...slot,
                available: status === 'available',
                status
            };
        });

        res.json({
            success: true,
            court,
            date,
            count: data.length,
            data
        });
    } catch (error) {
        next(error);
    }
};
