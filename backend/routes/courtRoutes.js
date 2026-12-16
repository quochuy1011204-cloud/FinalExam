const express = require('express');

const {
    getCourts,
    getCourtById,
    createCourt,
    updateCourt,
    deleteCourt
} = require('../controllers/courtController');

const {
    getAvailability
} = require('../controllers/timeSlotController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getCourts);

router.get(
    '/:id/availability',
    protect,
    getAvailability
);

router.get('/:id', protect, getCourtById);

router.post(
    '/',
    protect,
    authorize('admin'),
    createCourt
);

router.put(
    '/:id',
    protect,
    authorize('admin'),
    updateCourt
);

router.delete(
    '/:id',
    protect,
    authorize('admin'),
    deleteCourt
);

module.exports = router;
