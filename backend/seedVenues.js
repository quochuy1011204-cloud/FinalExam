
require('dotenv').config();

const mongoose = require('mongoose');
const Venue = require('./models/Venue');

const venues = [
  {
    name: 'Green Field Football',
    type: 'Bóng đá',
    address: 'Vĩnh Hải, Nha Trang, Khánh Hòa',
    description: 'Sân cỏ nhân tạo rộng rãi, phù hợp thi đấu và luyện tập.',
    price: 300000,
    images: ['https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900'],
    status: 'active'
  },
  {
    name: 'Badminton Center',
    type: 'Cầu lông',
    address: 'Phước Long, Nha Trang, Khánh Hòa',
    description: 'Sân cầu lông trong nhà, ánh sáng tốt.',
    price: 80000,
    images: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900'],
    status: 'active'
  },
  {
    name: 'Basketball Arena',
    type: 'Bóng rổ',
    address: 'Vĩnh Nguyên, Nha Trang, Khánh Hòa',
    description: 'Sân bóng rổ rộng, thích hợp luyện tập và thi đấu.',
    price: 150000,
    images: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=900'],
    status: 'active'
  },
  {
    name: 'Tennis Garden',
    type: 'Tennis',
    address: 'Lộc Thọ, Nha Trang, Khánh Hòa',
    description: 'Sân tennis ngoài trời, không gian thoáng mát.',
    price: 200000,
    images: ['https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=900'],
    status: 'active'
  },
  {
    name: 'Volleyball Club',
    type: 'Bóng chuyền',
    address: 'Vĩnh Thạnh, Nha Trang, Khánh Hòa',
    description: 'Sân bóng chuyền dành cho hoạt động thể thao và giao lưu.',
    price: 120000,
    images: ['https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=900'],
    status: 'active'
  }
];

async function seedVenues() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Đã kết nối MongoDB');

    for (const venue of venues) {
      await Venue.updateOne(
        { name: venue.name },
        { $setOnInsert: venue },
        { upsert: true }
      );
    }

    console.log('Đã thêm hoặc kiểm tra 5 sân mẫu!');
  } catch (error) {
    console.error('Lỗi:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedVenues();
