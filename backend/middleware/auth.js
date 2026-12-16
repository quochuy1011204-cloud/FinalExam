
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Ki?m tra dang nh?p
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng dang nh?p!'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Tài kho?n không t?n t?i!'
      });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token không h?p l? ho?c dã h?t h?n!'
    });
  }
};

// Ki?m tra quy?n Admin
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'B?n không có quy?n Admin!'
  });
};

module.exports = { protect, adminOnly };
