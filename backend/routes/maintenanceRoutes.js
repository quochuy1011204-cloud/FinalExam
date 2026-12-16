
const express = require('express');
const router = express.Router();

const {
  getMaintenances,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance
} = require('../controllers/maintenanceController');

const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getMaintenances);
router.post('/', protect, adminOnly, createMaintenance);
router.put('/:id', protect, adminOnly, updateMaintenance);
router.delete('/:id', protect, adminOnly, deleteMaintenance);

module.exports = router;
