# SPORT ARENA – SMART BOOKING SYSTEM

## DỰ ÁN KẾT THÚC MÔN NODEJS & REACT NATIVE

### Chủ đề 31: Sport Venue – Sân thể thao

## 1. Thông tin sinh viên

- Sinh viên: [Họ tên đầy đủ của Huy]
- MSSV: [Mã sinh viên]
- Lớp: [Tên lớp]
- Tên dự án: SPORT ARENA
- Chủ đề: 31 – Sport Venue

## 2. Giới thiệu dự án

SPORT ARENA là hệ thống quản lý và đặt sân thể thao
trực tuyến, hỗ trợ quản trị viên quản lý sân, khung giờ,
bảng giá, lịch đặt sân, bảo dưỡng và đánh giá.

Khách hàng có thể tìm kiếm sân thể thao, kiểm tra khung
giờ trống, đặt sân, đổi lịch, hủy lịch và đánh giá chất
lượng sân sau khi sử dụng.

Hệ thống gồm Website quản trị, REST API và ứng dụng
Android sử dụng chung cơ sở dữ liệu MongoDB.

## 3. Liên kết dự án

| Nội dung | Liên kết |
|----------|----------|
| GitHub | https://github.com/quochuy1011204-cloud/FinalExam |
| Website Render | https://finalexam-0dtl.onrender.com |
| API Health | https://finalexam-0dtl.onrender.com/api/health |
| Tài liệu phân tích | [DOC.md](DOC.md) |
| Postman Collection | [SportArena.postman_collection.json](postman/SportArena.postman_collection.json) |
| APK Android | Bổ sung sau khi build |
| Video demo | Bổ sung sau khi quay |

## 4. Công nghệ sử dụng

### Backend

- NodeJS
- Express Framework
- MongoDB Atlas
- Mongoose
- RESTful API
- JWT Authentication
- bcryptjs
- MVC Architecture
- Helmet
- Express Rate Limit

### Website

- HTML5
- CSS3
- JavaScript
- EJS Template Engine
- Fetch API
- Responsive Design

### Mobile

- React Native
- Expo
- React Navigation
- Axios
- Expo SecureStore
- React Native Vibration
- Expo EAS Build

### Công cụ phát triển

- Visual Studio Code
- GitHub
- Postman
- MongoDB Atlas
- Render
- Expo Go

## 5. Chức năng hệ thống

### Quản trị viên

- Đăng nhập và đăng xuất.
- Dashboard thống kê hệ thống.
- Quản lý danh sách sân thể thao.
- Thêm, sửa, xóa sân.
- Quản lý khung giờ hoạt động.
- Quản lý bảng giá.
- Quản lý lịch đặt sân.
- Xác nhận và hoàn thành lịch đặt.
- Quản lý lịch bảo dưỡng.
- Quản lý đánh giá của khách hàng.
- Cập nhật hồ sơ cá nhân.

### Khách hàng

- Đăng ký tài khoản.
- Đăng nhập và đăng xuất.
- Tìm kiếm sân thể thao.
- Lọc theo loại sân.
- Kiểm tra khung giờ trống.
- Đặt sân.
- Đổi lịch đặt.
- Hủy lịch đặt.
- Xác nhận đã sử dụng sân.
- Đánh giá chất lượng sân.
- Quản lý hồ sơ cá nhân.

## 6. Danh sách loại sân

- Bóng đá.
- Cầu lông.
- Tennis.
- Pickleball.

## 7. Cấu trúc thư mục

```text
FinalExam/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── public/
│   │   ├── css/
│   │   └── js/
│   ├── routes/
│   ├── scripts/
│   ├── views/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── config/
│   │   ├── screens/
│   │   └── services/
│   ├── App.js
│   ├── app.json
│   ├── eas.json
│   └── package.json
│
├── postman/
│   ├── SportArena.postman_collection.json
│   └── README.md
│
├── screenshots/
├── .gitignore
├── DOC.md
└── README.md
```

## 8. Cơ sở dữ liệu MongoDB

Hệ thống sử dụng 6 collection:

| Collection | Chức năng |
|------------|-----------|
| users | Quản lý tài khoản người dùng |
| courts | Quản lý sân thể thao |
| timeslots | Quản lý khung giờ và bảng giá |
| bookings | Quản lý lịch đặt sân |
| maintenances | Quản lý bảo dưỡng |
| reviews | Quản lý đánh giá |

## 9. Danh sách trang Website

| Trang | Đường dẫn |
|-------|-----------|
| Đăng nhập | / |
| Tổng quan | /dashboard |
| Quản lý sân | /courts |
| Khung giờ | /timeslots |
| Lịch đặt sân | /bookings |
| Bảo dưỡng | /maintenances |
| Đánh giá | /reviews |
| Hồ sơ | /profile |

Các trang sử dụng chung layout EJS và kiểm tra
quyền truy cập thông qua REST API.

## 10. Màn hình Mobile

1. Đăng nhập.
2. Đăng ký tài khoản.
3. Trang chủ.
4. Tìm kiếm sân.
5. Đặt sân và đổi lịch.
6. Danh sách lịch đặt.
7. Đánh giá sân.
8. Hồ sơ cá nhân.

## 11. Tính năng thiết bị

Ứng dụng sử dụng tính năng rung điện thoại khi đặt sân,
hủy lịch hoặc cập nhật trạng thái lịch thành công.

Token được lưu bằng Expo SecureStore nhằm hạn chế
việc lưu thông tin xác thực dưới dạng văn bản thường.

## 12. REST API

Hệ thống cung cấp 32 endpoint REST API.

Các nhóm API:

- Health.
- Authentication.
- Profile.
- Courts.
- Timeslots.
- Bookings.
- Maintenances.
- Reviews.

Postman Collection gồm 44 request, bao gồm các trường
hợp thành công và kiểm thử lỗi.

Chi tiết API được trình bày trong [DOC.md](DOC.md).

## 13. Hướng dẫn cài đặt Backend

Mở Terminal:

```powershell
cd backend
npm.cmd ci
Copy-Item .env.example .env
```

Cấu hình các biến môi trường trong file `.env`:

```env
PORT=3000
MONGO_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_JWT_SECRET
JWT_EXPIRES_IN=7d
NODE_ENV=development
ADMIN_EMAIL=YOUR_ADMIN_EMAIL
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD
```

Tạo tài khoản quản trị nếu chưa có:

```powershell
node scripts/createAdmin.js
```

Khởi động Backend:

```powershell
npm.cmd start
```

Truy cập:

```text
http://localhost:3000
http://localhost:3000/api/health
```

Không đưa file `.env` thật lên GitHub.

## 14. Hướng dẫn chạy Mobile

Mở Terminal tại thư mục mobile:

```powershell
cd mobile
npm.cmd ci
npx.cmd expo start
```

Ứng dụng sử dụng API:

```text
https://finalexam-0dtl.onrender.com/api
```

Mở Expo Go phiên bản tương thích và quét mã QR
để chạy ứng dụng trên điện thoại.

## 15. Build APK Android

```powershell
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest build:configure
npx.cmd eas-cli@latest build -p android --profile preview
```

APK và liên kết EAS Build sẽ được bổ sung
sau khi build thành công.

## 16. Triển khai Render

- Root Directory: backend
- Build Command: npm ci
- Start Command: npm start
- Health Check Path: /api/health

Cấu hình MONGO_URI, JWT_SECRET và các biến môi trường
cần thiết trong Render Dashboard.

Website:

https://finalexam-0dtl.onrender.com

## 17. Kiểm thử hệ thống

Sử dụng Postman để kiểm thử các mã HTTP:

| Mã HTTP | Ý nghĩa |
|---------|---------|
| 200 | Thành công |
| 201 | Tạo dữ liệu thành công |
| 400 | Dữ liệu không hợp lệ |
| 401 | Chưa xác thực |
| 403 | Không đủ quyền |
| 404 | Không tìm thấy |
| 409 | Xung đột dữ liệu |
| 429 | Quá nhiều yêu cầu |
| 500 | Lỗi máy chủ |

Kiểm thử các nghiệp vụ:

- Đăng nhập đúng và sai mật khẩu.
- Kiểm tra phân quyền.
- Thêm, sửa và xóa sân.
- Thêm khung giờ.
- Đặt sân và hủy lịch.
- Kiểm tra đặt sân trùng lịch.
- Quản lý bảo dưỡng.
- Đánh giá sau khi sử dụng.
- Khôi phục phiên đăng nhập trên Mobile.
- Kiểm tra tính năng rung điện thoại.

## 18. Hình ảnh minh chứng

Ảnh minh chứng được lưu tại thư mục `screenshots/`.

Dự kiến gồm:

- Giao diện Website.
- Các chức năng CRUD.
- Kết quả kiểm thử Postman.
- Cơ sở dữ liệu MongoDB Atlas.
- Triển khai Render.
- Các màn hình Mobile.
- Kết quả build APK Android.

Cập nhật hình ảnh và kết quả kiểm thử thực tế
sau khi hoàn thành quá trình chạy thử.

## 19. Video demo

Bổ sung đường dẫn video Google Drive sau khi quay.

## 20. Kết luận

SPORT ARENA hướng đến việc xây dựng hệ thống quản lý
và đặt sân thể thao thuận tiện, đồng bộ dữ liệu giữa
Website và ứng dụng Mobile, hỗ trợ quản lý nghiệp vụ
thông qua REST API và cơ sở dữ liệu MongoDB.

---

SPORT ARENA – SMART BOOKING SYSTEM

FINAL EXAM – TOPIC 31
