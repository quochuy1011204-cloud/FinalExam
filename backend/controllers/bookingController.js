const mongoose = require('mongoose');
const crypto = require('crypto');

const Booking = require('../models/Booking');
const Court = require('../models/Court');
const TimeSlot = require('../models/TimeSlot');
const Maintenance = require('../models/Maintenance');

// Tạo lỗi nghiệp vụ
const fail = (status, message) => {
    const error = new Error(message);
    error.status = status;
    throw error;
};

// Xử lý lỗi
const handleError = (error, res, next) => {
    console.error('Booking Error:', error.message);

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Khung giờ đã được đặt hoặc dữ liệu bị trùng'
        });
    }

    if (error.status) {
        return res.status(error.status).json({
            success: false,
            message: error.message
        });
    }

    next(error);
};

// Lấy thông tin liên quan
const populateBooking = query => query
    .populate('userId', 'fullname email phone')
    .populate('courtId', 'code name sportType location')
    .populate('timeSlotId', 'startTime endTime price');

// Kiểm tra quyền truy cập lịch đặt
const findBooking = async (req) => {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
        fail(404, 'Không tìm thấy lịch đặt');
    }

    if (
        req.user.role !== 'admin' &&
        String(booking.userId) !== String(req.user._id)
    ) {
        fail(403, 'Bạn không có quyền truy cập lịch đặt này');
    }

    return booking;
};

// Kiểm tra dữ liệu đặt sân
const validateBooking = async (
    courtId,
    timeSlotId,
    bookingDate,
    excludeId
) => {

    courtId = String(courtId || '').trim();
    timeSlotId = String(timeSlotId || '').trim();

    console.log('================================');
    console.log('KIEM TRA DAT SAN');
    console.log('Court ID:', courtId);
    console.log('TimeSlot ID:', timeSlotId);
    console.log('Booking Date:', bookingDate);
    console.log('Database:', mongoose.connection.name);
    console.log('================================');

    // Kiểm tra ID
    if (
        !mongoose.isValidObjectId(courtId) ||
        !mongoose.isValidObjectId(timeSlotId)
    ) {
        fail(400, 'ID sân hoặc khung giờ không hợp lệ');
    }

    // Kiểm tra ngày
    if (
        typeof bookingDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
    ) {
        fail(400, 'Ngày đặt phải có dạng YYYY-MM-DD');
    }

    const day = new Date(bookingDate + 'T00:00:00Z');

    if (
        Number.isNaN(day.getTime()) ||
        day.toISOString().slice(0, 10) !== bookingDate
    ) {
        fail(400, 'Ngày đặt không hợp lệ');
    }

    // Tìm sân
    const court = await Court.findById(courtId);

    console.log('Court found:', court);

    if (!court) {
        fail(404, 'Không tìm thấy ID sân');
    }

    if (court.status !== 'active') {
        fail(400, 'Sân hiện không hoạt động');
    }

    // Tìm khung giờ riêng theo ID
    const slot = await TimeSlot.findById(timeSlotId);

    console.log('TimeSlot found:', slot);

    if (!slot) {
        fail(404, 'ID khung giờ không tồn tại trong MongoDB');
    }

    // Kiểm tra khung giờ có thuộc sân không
    console.log('Court ID requested:', courtId);
    console.log('Court ID in TimeSlot:', String(slot.courtId));

    if (String(slot.courtId) !== String(court._id)) {
        fail(400, 'Khung giờ không thuộc sân đã chọn');
    }

    // Kiểm tra trạng thái khung giờ
    if (slot.active !== true) {
        fail(400, 'Khung giờ đang bị vô hiệu hóa');
    }

    console.log('TimeSlot validation: OK');

    const start = new Date(
        `${bookingDate}T${slot.startTime}:00+07:00`
    );

    const end = new Date(
        `${bookingDate}T${slot.endTime}:00+07:00`
    );

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
    ) {
        fail(400, 'Thời gian đặt sân không hợp lệ');
    }

    if (start <= new Date()) {
        fail(400, 'Không thể đặt sân trong quá khứ');
    }

    // Kiểm tra lịch bảo dưỡng
    const maintenance = await Maintenance.exists({
        courtId: court._id,
        status: {
            $in: ['scheduled', 'processing']
        },
        startDate: { $lt: end },
        endDate: { $gt: start }
    });

    if (maintenance) {
        fail(409, 'Sân đang trong thời gian bảo dưỡng');
    }

    // Kiểm tra các khung giờ chồng lấn
    const overlappingSlots = await TimeSlot.find({
        courtId: court._id,
        startTime: { $lt: slot.endTime },
        endTime: { $gt: slot.startTime }
    }).select('_id');

    const filter = {
        courtId: court._id,
        timeSlotId: {
            $in: overlappingSlots.map(item => item._id)
        },
        bookingDate,
        isReserved: true
    };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    const existingBooking = await Booking.exists(filter);

    if (existingBooking) {
        fail(409, 'Khung giờ này đã được đặt');
    }

    console.log('Booking validation: SUCCESS');
    console.log('Court:', court.name);
    console.log('Time:', slot.startTime, '-', slot.endTime);
    console.log('Price:', slot.price);

    return slot;
};

// Lấy thời gian của lịch đặt
const getBookingTimes = async booking => {
    const slot = await TimeSlot.findById(
        booking.timeSlotId
    );

    if (!slot) {
        fail(409, 'Khung giờ không còn tồn tại');
    }

    return {
        start: new Date(
            `${booking.bookingDate}T${slot.startTime}:00+07:00`
        ),

        end: new Date(
            `${booking.bookingDate}T${slot.endTime}:00+07:00`
        )
    };
};

// ========================================
// GET - DANH SACH LICH DAT
// ========================================

exports.getBookings = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role !== 'admin') {
            filter.userId = req.user._id;
        }

        if (req.query.status) {
            filter.status = String(req.query.status);
        }

        if (req.query.date) {
            filter.bookingDate = String(req.query.date);
        }

        if (req.query.courtId) {
            filter.courtId = String(req.query.courtId);
        }

        const bookings = await populateBooking(
            Booking.find(filter)
        ).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// ========================================
// GET - CHI TIET LICH DAT
// ========================================

exports.getBookingById = async (req, res, next) => {
    try {
        const booking = await findBooking(req);

        const data = await populateBooking(
            Booking.findById(booking._id)
        );

        res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// ========================================
// POST - DAT SAN
// ========================================

exports.createBooking = async (req, res, next) => {
    try {
        const {
            courtId,
            timeSlotId,
            bookingDate,
            note
        } = req.body || {};

        const slot = await validateBooking(
            courtId,
            timeSlotId,
            bookingDate
        );

        const booking = await Booking.create({
            bookingCode: 'BK-' + crypto.randomUUID(),
            userId: req.user._id,

            courtId: slot.courtId,
            timeSlotId: slot._id,

            bookingDate,
            totalPrice: slot.price,

            note: typeof note === 'string'
                ? note.trim()
                : '',

            status: 'pending',
            isReserved: true,
            customerConfirmed: false
        });

        console.log('DAT SAN THANH CONG');
        console.log('Booking ID:', booking._id);
        console.log('Booking Code:', booking.bookingCode);

        res.status(201).json({
            success: true,
            message: 'Đặt sân thành công',
            data: booking
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// ========================================
// PUT - CAP NHAT LICH DAT
// ========================================

exports.updateBooking = async (req, res, next) => {
    try {
        const booking = await findBooking(req);

        if (
            !['pending', 'confirmed'].includes(
                booking.status
            )
        ) {
            fail(400, 'Không thể thay đổi lịch đặt này');
        }

        const { start } = await getBookingTimes(booking);

        if (start <= new Date()) {
            fail(400, 'Lịch đặt đã đến giờ sử dụng');
        }

        const courtId =
            req.body.courtId ?? booking.courtId;

        const timeSlotId =
            req.body.timeSlotId ?? booking.timeSlotId;

        const bookingDate =
            req.body.bookingDate ?? booking.bookingDate;

        const slot = await validateBooking(
            courtId,
            timeSlotId,
            bookingDate,
            booking._id
        );

        booking.courtId = slot.courtId;
        booking.timeSlotId = slot._id;
        booking.bookingDate = bookingDate;
        booking.totalPrice = slot.price;

        if (typeof req.body.note === 'string') {
            booking.note = req.body.note.trim();
        }

        booking.status = 'pending';
        booking.isReserved = true;
        booking.customerConfirmed = false;

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật lịch đặt thành công',
            data: booking
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// ========================================
// DELETE - HUY LICH DAT
// ========================================

exports.cancelBooking = async (req, res, next) => {
    try {
        const booking = await findBooking(req);

        if (
            !['pending', 'confirmed'].includes(
                booking.status
            )
        ) {
            fail(400, 'Không thể hủy lịch đặt này');
        }

        const { start } = await getBookingTimes(booking);

        if (start <= new Date()) {
            fail(400, 'Không thể hủy sau giờ bắt đầu');
        }

        booking.status = 'cancelled';
        booking.isReserved = false;

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Hủy lịch đặt thành công',
            data: booking
        });

    } catch (error) {
        handleError(error, res, next);
    }
};

// ========================================
// PATCH - CAP NHAT TRANG THAI
// ========================================

exports.updateStatus = async (req, res, next) => {
    try {
        const booking = await findBooking(req);
        const { status } = req.body;

        const { start, end } =
            await getBookingTimes(booking);

        if (req.user.role === 'admin') {

            if (
                status === 'confirmed' &&
                booking.status === 'pending' &&
                start > new Date()
            ) {
                booking.status = 'confirmed';

            } else if (
                status === 'completed' &&
                booking.status === 'confirmed' &&
                end <= new Date()
            ) {
                booking.status = 'completed';

            } else if (
                status === 'cancelled' &&
                ['pending', 'confirmed'].includes(
                    booking.status
                ) &&
                start > new Date()
            ) {
                booking.status = 'cancelled';
                booking.isReserved = false;

            } else {
                fail(400, 'Chuyển trạng thái không hợp lệ');
            }

        } else {

            if (
                status !== 'completed' ||
                !['confirmed', 'completed'].includes(
                    booking.status
                ) ||
                end > new Date()
            ) {
                fail(400, 'Chưa thể xác nhận sử dụng sân');
            }

            booking.status = 'completed';
            booking.customerConfirmed = true;
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật trạng thái thành công',
            data: booking
        });

    } catch (error) {
        handleError(error, res, next);
    }
};
