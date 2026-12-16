const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Tạo JWT Token
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id.toString() },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
            algorithm: 'HS256'
        }
    );
};

// Đăng ký
exports.register = async (req, res, next) => {
    try {
        const { fullname, email, password, phone } = req.body;

        if (
            typeof fullname !== 'string' ||
            !fullname.trim() ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin'
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu từ 8 ký tự và tối đa 72 byte'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email đã được sử dụng'
            });
        }

        const user = await User.create({
            fullname: fullname.trim(),
            email: normalizedEmail,
            password,
            phone,
            role: 'customer'
        });

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công',
            token: generateToken(user),
            user
        });

    } catch (error) {
        next(error);
    }
};

// Đăng nhập
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select('+password');

        if (
            !user ||
            !(await user.comparePassword(password))
        ) {
            return res.status(401).json({
                success: false,
                message: 'Email hoặc mật khẩu không chính xác'
            });
        }

        if (!user.active) {
            return res.status(403).json({
                success: false,
                message: 'Tài khoản đã bị khóa'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công',
            token: generateToken(user),
            user
        });

    } catch (error) {
        next(error);
    }
};
