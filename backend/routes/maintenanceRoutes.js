const express = require('express');

const {
    getMaintenances,
    getMaintenanceById,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance
} = require('../controllers/maintenanceController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// Chỉ Admin được quản lý bảo dưỡng
router.use(protect, authorize('admin'));

router.get('/', getMaintenances);
router.get('/:id', getMaintenanceById);
router.post('/', createMaintenance);
router.put('/:id', updateMaintenance);
router.delete('/:id', deleteMaintenance);

module.exports = router;
