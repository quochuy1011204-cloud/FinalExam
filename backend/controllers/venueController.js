
const Venue = require('../models/Venue');

// Lấy danh sách sân
const getVenues = async (req, res) => {
  try {
    const { type, keyword, status } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;

    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { address: { $regex: keyword, $options: 'i' } }
      ];
    }

    const venues = await Venue.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: venues.length,
      venues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách sân!',
      error: error.message
    });
  }
};

// Lấy chi tiết sân
const getVenueById = async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân!'
      });
    }

    res.status(200).json({
      success: true,
      venue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'ID sân không hợp lệ!'
    });
  }
};

// Thêm sân
const createVenue = async (req, res) => {
  try {
    const { name, type, address, description, images, status } = req.body;

    if (!name || !type || !address) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập tên sân, loại sân và địa chỉ!'
      });
    }

    const venue = await Venue.create({
      name,
      type,
      address,
      description,
      images,
      status
    });

    res.status(201).json({
      success: true,
      message: 'Thêm sân thành công!',
      venue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể thêm sân!',
      error: error.message
    });
  }
};

// Cập nhật sân
const updateVenue = async (req, res) => {
  try {
    const venue = await Venue.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật sân thành công!',
      venue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể cập nhật sân!',
      error: error.message
    });
  }
};

// Xóa sân
const deleteVenue = async (req, res) => {
  try {
    const venue = await Venue.findByIdAndDelete(req.params.id);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân!'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa sân thành công!'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể xóa sân!',
      error: error.message
    });
  }
};

module.exports = {
  getVenues,
  getVenueById,
  createVenue,
  updateVenue,
  deleteVenue
};
