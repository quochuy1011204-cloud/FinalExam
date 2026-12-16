
const Maintenance = require('../models/Maintenance');
const TimeSlot = require('../models/TimeSlot');

// Lấy danh sách bảo trì
const getMaintenances = async (req, res) => {
  try {
    const filter = {};

    if (req.query.venueId) {
      filter.venueId = req.query.venueId;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const maintenances = await Maintenance.find(filter)
      .populate('venueId', 'name type address')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      total: maintenances.length,
      maintenances
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách bảo trì!',
      error: error.message
    });
  }
};

// Thêm lịch bảo trì
const createMaintenance = async (req, res) => {
  try {
    const { venueId, date, startTime, endTime, reason } = req.body;

    if (!venueId || !date || !startTime || !endTime || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin bảo trì!'
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        success: false,
        message: 'Giờ kết thúc phải sau giờ bắt đầu!'
      });
    }

    const maintenance = await Maintenance.create({
      venueId,
      date,
      startTime,
      endTime,
      reason
    });

    // Chuyển các khung giờ bị ảnh hưởng sang bảo trì
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);

    await TimeSlot.updateMany(
      {
        venueId,
        date: { $gte: start, $lt: end },
        startTime: { $gte: startTime },
        endTime: { $lte: endTime },
        status: 'available'
      },
      { $set: { status: 'maintenance' } }
    );

    res.status(201).json({
      success: true,
      message: 'Tạo lịch bảo trì thành công!',
      maintenance
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể tạo lịch bảo trì!',
      error: error.message
    });
  }
};

// Cập nhật trạng thái bảo trì
const updateMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch bảo trì!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật bảo trì thành công!',
      maintenance
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể cập nhật bảo trì!',
      error: error.message
    });
  }
};

// Xóa lịch bảo trì
const deleteMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findByIdAndDelete(req.params.id);

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch bảo trì!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa lịch bảo trì thành công!'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể xóa lịch bảo trì!',
      error: error.message
    });
  }
};

module.exports = {
  getMaintenances,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance
};
