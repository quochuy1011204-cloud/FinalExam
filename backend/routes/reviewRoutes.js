const express = require('express');

const {
    getReviews,
    getReviewById,
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getReviews);

router.get('/:id', protect, getReviewById);

router.post(
    '/',
    protect,
    authorize('customer'),
    createReview
);

router.put(
    '/:id',
    protect,
    authorize('customer'),
    updateReview
);

router.delete(
    '/:id',
    protect,
    deleteReview
);

module.exports = router;
