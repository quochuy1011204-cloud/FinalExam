const User = require('../models/User');

// Xem hồ sơ cá nhân
exports.getProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        data: req.user
    });
};

// Cập nhật hồ sơ cá nhân
exports.updateProfile = async (req, res, next) => {
    try {
        const { fullname, phone } = req.body;

        const user = await User.findById(req.user._id);

        if (fullname !== undefined) {
            if (
                typeof fullname !== 'string' ||
                !fullname.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Họ tên không hợp lệ'
                });
            }

            user.fullname = fullname.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Số điện thoại không hợp lệ'
                });
            }

            user.phone = phone.trim();
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật hồ sơ thành công',
            data: user
        });

    } catch (error) {
        next(error);
    }
};
