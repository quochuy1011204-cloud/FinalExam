
const TimeSlot = require('../models/TimeSlot');

// Lấy danh sách khung giờ
const getTimeSlots = async (req, res) => {
  try {
    const filter = {};

    if (req.query.venueId) {
      filter.venueId = req.query.venueId;
    }

    if (req.query.date) {
      const date = new Date(req.query.date);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      filter.date = {
        $gte: date,
        $lt: nextDate
      };
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const timeSlots = await TimeSlot.find(filter)
      .populate('venueId', 'name type address')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      total: timeSlots.length,
      timeSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách khung giờ!',
      error: error.message
    });
  }
};

// Lấy chi tiết khung giờ
const getTimeSlotById = async (req, res) => {
  try {
    const timeSlot = await TimeSlot.findById(req.params.id)
      .populate('venueId', 'name type address');

    if (!timeSlot) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khung giờ!'
      });
    }

    res.status(200).json({
      success: true,
      timeSlot
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'ID khung giờ không hợp lệ!'
    });
  }
};

// Thêm khung giờ
const createTimeSlot = async (req, res) => {
  try {
    const { venueId, date, startTime, endTime, price } = req.body;

    if (!venueId || !date || !startTime || !endTime || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin khung giờ!'
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        success: false,
        message: 'Giờ kết thúc phải sau giờ bắt đầu!'
      });
    }

    const existing = await TimeSlot.findOne({
      venueId,
      date: new Date(date),
      startTime
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Khung giờ này đã tồn tại!'
      });
    }

    const timeSlot = await TimeSlot.create({
      venueId,
      date,
      startTime,
      endTime,
      price
    });

    res.status(201).json({
      success: true,
      message: 'Thêm khung giờ thành công!',
      timeSlot
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể thêm khung giờ!',
      error: error.message
    });
  }
};

// Cập nhật khung giờ
const updateTimeSlot = async (req, res) => {
  try {
    const timeSlot = await TimeSlot.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!timeSlot) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khung giờ!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật khung giờ thành công!',
      timeSlot
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể cập nhật khung giờ!',
      error: error.message
    });
  }
};

// Xóa khung giờ
const deleteTimeSlot = async (req, res) => {
  try {
    const timeSlot = await TimeSlot.findByIdAndDelete(req.params.id);

    if (!timeSlot) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khung giờ!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa khung giờ thành công!'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể xóa khung giờ!',
      error: error.message
    });
  }
};

module.exports = {
  getTimeSlots,
  getTimeSlotById,
  createTimeSlot,
  updateTimeSlot,
  deleteTimeSlot
};
