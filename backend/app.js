
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const venueRoutes = require('./routes/venueRoutes');
const timeSlotRoutes = require('./routes/timeSlotRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  next();
});

// Pug
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Public
app.use(express.static(path.join(__dirname, 'public')));

// ===============================
// WEBSITE ROUTES
// ===============================

// Trang chủ
app.get('/', (req, res) => {
  res.render('home', {
    title: 'SportVenue - Trang chủ'
  });
});

// Đăng nhập
app.get('/login', (req, res) => {
  res.render('auth/login', {
    title: 'Đăng nhập - SportVenue'
  });
});

// Đăng ký
app.get('/register', (req, res) => {
  res.render('auth/register', {
    title: 'Đăng ký - SportVenue'
  });
});

// Danh sách sân
app.get('/venues', (req, res) => {
  res.render('venues/index', {
    title: 'Danh sách sân - SportVenue'
  });
});

// Chi tiết một sân
app.get('/venues/:id', (req, res) => {
  res.render('venues/detail', {
    title: 'Chi tiết sân - SportVenue',
    venueId: req.params.id
  });
});

// Đặt sân
app.get('/bookings/create', (req, res) => {
  res.render('bookings/create', {
    title: 'Đặt sân - SportVenue',
    venueId: req.query.venueId || ''
  });
});

// Lịch đặt sân của tôi
app.get('/my-bookings', (req, res) => {
  res.render('bookings/my-bookings', {
    title: 'Lịch đặt sân của tôi - SportVenue'
  });
});

// Giới thiệu
app.get('/about', (req, res) => {
  res.redirect('/#about');
});

// ===============================
// REST API ROUTES
// ===============================

app.use('/api/auth', authRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/timeslots', timeSlotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/maintenances', maintenanceRoutes);
app.use('/api/reviews', reviewRoutes);

// Kiểm tra API
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SportVenue API đang hoạt động!',
    version: '1.0.0'
  });
});

// ===============================
// 404
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Không tìm thấy đường dẫn!'
  });
});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log('================================');
      console.log('SPORTVENUE ĐANG HOẠT ĐỘNG');
      console.log(`Website: http://localhost:${PORT}`);
      console.log(`Danh sách sân: http://localhost:${PORT}/venues`);
      console.log(`Lịch đặt của tôi: http://localhost:${PORT}/my-bookings`);
      console.log(`API: http://localhost:${PORT}/api`);
      console.log('================================');
    });

  } catch (error) {
    console.error('Lỗi khởi động:', error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
