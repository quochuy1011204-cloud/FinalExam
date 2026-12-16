require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const createAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error(
                'Vui lòng cấu hình ADMIN_EMAIL và ADMIN_PASSWORD hợp lệ'
            );
        }

        await connectDB();

        const existingAdmin = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingAdmin) {
            console.log('Email này đã tồn tại!');
            return;
        }

        const admin = await User.create({
            fullname: 'SPORT ARENA ADMIN',
            email,
            password,
            role: 'admin',
            active: true
        });

        console.log('Tạo Admin thành công!');
        console.log('Email:', admin.email);
        console.log('Role:', admin.role);

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
