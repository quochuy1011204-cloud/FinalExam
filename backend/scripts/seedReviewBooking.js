require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Court = require('../models/Court');
const TimeSlot = require('../models/TimeSlot');
const Booking = require('../models/Booking');

const run = async () => {
    try {
        if (process.env.NODE_ENV !== 'development') {
            throw new Error('Chỉ sử dụng trên môi trường development');
        }

        await connectDB();

        const customer = await User.findOne({
            email: 'customer@sportarena.com',
            role: 'customer',
            active: true
        });

        if (!customer) {
            throw new Error('Không tìm thấy tài khoản Customer');
        }

        const court = await Court.findById(
            '6b2246669b7a86479acaa88e'
        );

        if (!court) {
            throw new Error('Không tìm thấy sân');
        }

        const slot = await TimeSlot.findOne({
            courtId: court._id,
            active: true
        });

        if (!slot) {
            throw new Error('Không tìm thấy khung giờ');
        }

        await Booking.createIndexes();

        let booking = await Booking.findOne({
            bookingCode: 'DEMO-REVIEW-01'
        });

        if (booking) {
            if (
                String(booking.userId) !== String(customer._id)
            ) {
                throw new Error('Dữ liệu demo không thuộc tài khoản này');
            }
        } else {
            booking = await Booking.create({
                bookingCode: 'DEMO-REVIEW-01',
                userId: customer._id,
                courtId: court._id,
                timeSlotId: slot._id,
                bookingDate: '2026-12-15',
                totalPrice: slot.price,
                note: 'Du lieu gia lap kiem thu danh gia',
                status: 'confirmed',
                isReserved: true,
                customerConfirmed: false
            });
        }

        console.log('================================');
        console.log('TAO DU LIEU KIEM THU THANH CONG');
        console.log('Booking ID:', booking._id.toString());
        console.log('Status:', booking.status);
        console.log('================================');

        console.log(JSON.stringify({
            bookingId: booking._id.toString(),
            rating: 5,
            comment: 'San dep, sach se, dich vu tot'
        }, null, 4));

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
