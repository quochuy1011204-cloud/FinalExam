const express = require('express');

const {
    getTimeSlots,
    getTimeSlotById,
    createTimeSlot,
    updateTimeSlot,
    deleteTimeSlot
} = require('../controllers/timeSlotController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getTimeSlots);

router.get('/:id', protect, getTimeSlotById);

router.post(
    '/',
    protect,
    authorize('admin'),
    createTimeSlot
);

router.put(
    '/:id',
    protect,
    authorize('admin'),
    updateTimeSlot
);

router.delete(
    '/:id',
    protect,
    authorize('admin'),
    deleteTimeSlot
);

module.exports = router;
