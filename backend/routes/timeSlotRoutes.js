const express = require('express');
const router = express.Router();

const {
  getTimeSlots,
  getTimeSlotById,
  createTimeSlot,
  updateTimeSlot,
  deleteTimeSlot
} = require('../controllers/timeSlotController');

const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getTimeSlots);
router.get('/:id', getTimeSlotById);
router.post('/', protect, adminOnly, createTimeSlot);
router.put('/:id', protect, adminOnly, updateTimeSlot);
router.delete('/:id', protect, adminOnly, deleteTimeSlot);

module.exports = router;