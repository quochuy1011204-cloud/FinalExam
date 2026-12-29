const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const courtRoutes = require('./routes/courtRoutes');
const timeSlotRoutes = require('./routes/timeSlotRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Đường dẫn Website
app.get([
    '/',
    '/dashboard',
    '/courts',
    '/timeslots',
    '/bookings',
    '/maintenances',
    '/reviews',
    '/profile'
], (req, res) => {
    res.render('dashboard');
});

// Kiểm tra trạng thái API
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SPORT ARENA API is running',
        project: 'Sport Venue - Topic 31',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// REST API
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/timeslots', timeSlotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/maintenances', maintenanceRoutes);
app.use('/api/reviews', reviewRoutes);

// Middleware 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Không tìm thấy đường dẫn'
    });
});

// Middleware xử lý lỗi
app.use((err, req, res, next) => {
    console.error(err.message);

    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: Object.values(err.errors)
                .map(item => item.message)
        });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'ID không hợp lệ'
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Dữ liệu đã tồn tại'
        });
    }

    res.status(err.status || 500).json({
        success: false,
        message: 'Yêu cầu không thành công'
    });
});

module.exports = app;
