
const express = require('express');
const router = express.Router();

const {
  getReviews,
  createReview,
  deleteReview
} = require('../controllers/reviewController');

const { protect } = require('../middleware/auth');

// Lấy danh sách đánh giá
router.get('/', getReviews);

// Thêm đánh giá
router.post('/', protect, createReview);

// Xóa đánh giá
router.delete('/:id', protect, deleteReview);

module.exports = router;
