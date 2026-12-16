const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Kiểm tra JWT Token
exports.protect = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (
        !authorization ||
        !authorization.startsWith('Bearer ')
    ) {
        return res.status(401).json({
            success: false,
            message: 'Bạn chưa đăng nhập'
        });
    }

    const token = authorization.slice(7);
    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token không hợp lệ hoặc đã hết hạn'
        });
    }

    try {
        const user = await User.findById(decoded.id);

        if (!user || !user.active) {
            return res.status(401).json({
                success: false,
                message: 'Tài khoản không khả dụng'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        next(error);
    }
};

// Phân quyền truy cập
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền truy cập'
            });
        }

        next();
    };
};
