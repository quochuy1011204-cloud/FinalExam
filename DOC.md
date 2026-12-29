# TÀI LIỆU PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

# SPORT ARENA – CHỦ ĐỀ 31: SPORT VENUE

## 1. Thông tin dự án

- Tên dự án: SPORT ARENA – SMART BOOKING SYSTEM.
- Chủ đề 31: Sport Venue – Sân thể thao.
- Sinh viên: [Họ tên đầy đủ của Huy].
- MSSV: [Mã sinh viên].
- Lớp: [Tên lớp].

## 2. Mô tả bài toán

Việc quản lý sân thể thao bằng sổ sách hoặc
tin nhắn thủ công có thể gây khó khăn trong việc
kiểm soát lịch đặt, bảng giá và tình trạng sân.

SPORT ARENA được xây dựng nhằm hỗ trợ quản trị viên
quản lý hoạt động kinh doanh sân thể thao và giúp
khách hàng chủ động tìm kiếm, đặt sân trực tuyến.

Hệ thống gồm Website quản trị, ứng dụng Android
và REST API sử dụng chung cơ sở dữ liệu MongoDB.

## 3. Mục tiêu hệ thống

- Tin học hóa quy trình quản lý sân thể thao.
- Hỗ trợ tìm kiếm sân theo loại thể thao.
- Quản lý khung giờ và bảng giá.
- Hạn chế đặt trùng sân và khung giờ.
- Quản lý lịch bảo dưỡng.
- Hỗ trợ khách hàng đánh giá sân.
- Thống kê doanh thu.
- Đồng bộ dữ liệu giữa Website và Mobile.
- Bảo mật thông tin và phân quyền người dùng.

## 4. Đối tượng sử dụng

### 4.1. Quản trị viên

Quản trị viên chịu trách nhiệm quản lý dữ liệu
và các hoạt động nghiệp vụ của hệ thống.

Chức năng:

- Quản lý sân thể thao.
- Quản lý khung giờ và giá tiền.
- Quản lý lịch đặt sân.
- Xác nhận và hoàn thành lịch đặt.
- Quản lý bảo dưỡng.
- Quản lý đánh giá.
- Thống kê doanh thu.
- Quản lý hồ sơ cá nhân.

### 4.2. Khách hàng

Khách hàng sử dụng hệ thống để tìm kiếm
và đặt sân thể thao.

Chức năng:

- Đăng ký, đăng nhập.
- Tìm kiếm sân.
- Lọc theo loại sân.
- Xem khung giờ trống.
- Đặt sân.
- Đổi lịch và hủy lịch.
- Xác nhận đã sử dụng sân.
- Đánh giá chất lượng sân.
- Cập nhật thông tin cá nhân.

## 5. Kiến trúc hệ thống

```mermaid
flowchart LR
    A[Website EJS] --> B[REST API]
    C[React Native Expo] --> B
    B --> D[Express Framework]
    D --> E[Controllers]
    E --> F[Mongoose Models]
    F --> G[(MongoDB Atlas)]
```

Hệ thống sử dụng kiến trúc MVC:

- Model: định nghĩa cấu trúc và thao tác dữ liệu.
- View: giao diện Website EJS.
- Controller: xử lý nghiệp vụ.
- Routes: định tuyến REST API.
- Middleware: xác thực, phân quyền và xử lý lỗi.

Ứng dụng Mobile giao tiếp trực tiếp với REST API
thông qua Axios.

## 6. Phân tích cơ sở dữ liệu

Hệ thống sử dụng 6 collection MongoDB.

### 6.1. Collection users

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | Mã người dùng |
| fullname | String | Họ và tên |
| email | String | Email đăng nhập, duy nhất |
| password | String | Mật khẩu đã mã hóa |
| phone | String | Số điện thoại |
| role | String | admin hoặc customer |
| active | Boolean | Trạng thái tài khoản |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

### 6.2. Collection courts

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | ID sân |
| code | String | Mã sân duy nhất |
| name | String | Tên sân |
| sportType | String | Loại thể thao |
| description | String | Mô tả sân |
| location | String | Địa chỉ |
| image | String | Hình ảnh |
| capacity | Number | Sức chứa |
| status | String | Trạng thái sân |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Loại sân:

- football
- badminton
- tennis
- pickleball

Trạng thái:

- active
- maintenance
- inactive

### 6.3. Collection timeslots

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | ID khung giờ |
| courtId | ObjectId | ID sân |
| startTime | String | Giờ bắt đầu |
| endTime | String | Giờ kết thúc |
| price | Number | Giá khung giờ |
| active | Boolean | Trạng thái hoạt động |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

### 6.4. Collection bookings

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | ID lịch đặt |
| bookingCode | String | Mã đặt sân |
| userId | ObjectId | Người đặt |
| courtId | ObjectId | Sân thể thao |
| timeSlotId | ObjectId | Khung giờ |
| bookingDate | String | Ngày đặt |
| totalPrice | Number | Tổng giá tiền |
| note | String | Ghi chú |
| status | String | Trạng thái lịch |
| isReserved | Boolean | Trạng thái giữ chỗ |
| customerConfirmed | Boolean | Khách xác nhận sử dụng |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Trạng thái lịch đặt:

- pending: Chờ xác nhận.
- confirmed: Đã xác nhận.
- completed: Hoàn thành.
- cancelled: Đã hủy.

### 6.5. Collection maintenances

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | ID bảo dưỡng |
| courtId | ObjectId | ID sân |
| startDate | Date | Thời gian bắt đầu |
| endDate | Date | Thời gian kết thúc |
| reason | String | Lý do bảo dưỡng |
| cost | Number | Chi phí |
| note | String | Ghi chú |
| status | String | Trạng thái |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

### 6.6. Collection reviews

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| _id | ObjectId | ID đánh giá |
| userId | ObjectId | Người đánh giá |
| courtId | ObjectId | Sân được đánh giá |
| bookingId | ObjectId | Lịch đặt liên quan |
| rating | Number | Số sao từ 1 đến 5 |
| comment | String | Nhận xét |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

## 7. Sơ đồ quan hệ dữ liệu

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : dat_san
    COURTS ||--o{ TIMESLOTS : co_khung_gio
    COURTS ||--o{ BOOKINGS : duoc_dat
    TIMESLOTS ||--o{ BOOKINGS : duoc_chon
    COURTS ||--o{ MAINTENANCES : bao_duong
    USERS ||--o{ REVIEWS : danh_gia
    COURTS ||--o{ REVIEWS : nhan_danh_gia
    BOOKINGS ||--o| REVIEWS : lien_ket
```

## 8. Danh sách REST API

Base URL:

```text
https://finalexam-0dtl.onrender.com/api
```

### Health và Authentication

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 1 | GET | /health | Kiểm tra API |
| 2 | POST | /auth/register | Đăng ký |
| 3 | POST | /auth/login | Đăng nhập |

### Profile

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 4 | GET | /profile | Xem hồ sơ |
| 5 | PUT | /profile | Sửa hồ sơ |

### Courts

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 6 | GET | /courts | Danh sách sân |
| 7 | GET | /courts/:id | Chi tiết sân |
| 8 | GET | /courts/:id/availability | Kiểm tra giờ trống |
| 9 | POST | /courts | Thêm sân |
| 10 | PUT | /courts/:id | Sửa sân |
| 11 | DELETE | /courts/:id | Xóa sân |

### Timeslots

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 12 | GET | /timeslots | Danh sách khung giờ |
| 13 | GET | /timeslots/:id | Chi tiết khung giờ |
| 14 | POST | /timeslots | Thêm khung giờ |
| 15 | PUT | /timeslots/:id | Sửa khung giờ |
| 16 | DELETE | /timeslots/:id | Xóa khung giờ |

### Bookings

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 17 | GET | /bookings | Danh sách lịch đặt |
| 18 | GET | /bookings/:id | Chi tiết lịch đặt |
| 19 | POST | /bookings | Đặt sân |
| 20 | PUT | /bookings/:id | Đổi lịch |
| 21 | DELETE | /bookings/:id | Hủy lịch |
| 22 | PATCH | /bookings/:id/status | Cập nhật trạng thái |

### Maintenances

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 23 | GET | /maintenances | Danh sách bảo dưỡng |
| 24 | GET | /maintenances/:id | Chi tiết bảo dưỡng |
| 25 | POST | /maintenances | Thêm bảo dưỡng |
| 26 | PUT | /maintenances/:id | Sửa bảo dưỡng |
| 27 | DELETE | /maintenances/:id | Xóa bảo dưỡng |

### Reviews

| STT | Method | Endpoint | Chức năng |
|-----|--------|----------|-----------|
| 28 | GET | /reviews | Danh sách đánh giá |
| 29 | GET | /reviews/:id | Chi tiết đánh giá |
| 30 | POST | /reviews | Thêm đánh giá |
| 31 | PUT | /reviews/:id | Sửa đánh giá |
| 32 | DELETE | /reviews/:id | Xóa đánh giá |

## 9. Ví dụ REST API

### 9.1. Đăng nhập

Method: POST

Endpoint: /auth/login

```json
{
  "email": "EMAIL_DEMO",
  "password": "PASSWORD_DEMO"
}
```

Backend xác thực tài khoản và trả JWT Token.

### 9.2. Tạo sân

Method: POST

Endpoint: /courts

```json
{
  "code": "SA01",
  "name": "Sân bóng đá mini",
  "sportType": "football",
  "location": "Khu thể thao mẫu",
  "capacity": 10,
  "status": "active"
}
```

Yêu cầu quyền admin.

### 9.3. Tạo khung giờ

Method: POST

Endpoint: /timeslots

```json
{
  "courtId": "ID_SAN",
  "startTime": "17:00",
  "endTime": "18:00",
  "price": 150000
}
```

### 9.4. Đặt sân

Method: POST

Endpoint: /bookings

```json
{
  "courtId": "ID_SAN",
  "timeSlotId": "ID_KHUNG_GIO",
  "bookingDate": "YYYY-MM-DD",
  "note": "Đặt sân tập luyện"
}
```

Ngày đặt phải hợp lệ và chưa qua thời gian bắt đầu.

### 9.5. Cập nhật trạng thái

Method: PATCH

Endpoint: /bookings/:id/status

```json
{
  "status": "confirmed"
}
```

Quyền và thời điểm chuyển trạng thái được kiểm tra
tại Backend.

### 9.6. Đánh giá sân

Method: POST

Endpoint: /reviews

```json
{
  "bookingId": "ID_LICH_DAT",
  "rating": 5,
  "comment": "Sân đẹp và dịch vụ tốt"
}
```

Chỉ được đánh giá lịch thuộc sở hữu khách hàng,
đã hoàn thành và đã được xác nhận sử dụng.

## 10. Phân quyền và bảo mật

### Xác thực

Hệ thống sử dụng JWT để xác thực người dùng.

```text
Authorization: Bearer <token>
```

### Phân quyền

- Admin: quản lý dữ liệu và nghiệp vụ hệ thống.
- Customer: quản lý lịch đặt và hồ sơ của bản thân.

### Bảo mật

- Mã hóa mật khẩu bằng bcryptjs.
- Kiểm tra JWT Token.
- Phân quyền Middleware.
- Giới hạn yêu cầu đăng nhập.
- Kiểm tra dữ liệu đầu vào.
- Không đưa file .env thật lên GitHub.
- Sử dụng HTTPS khi triển khai.
- Lưu token Mobile bằng SecureStore.

## 11. Luồng đặt sân

```mermaid
flowchart TD
    A[Khách hàng đăng nhập] --> B[Tìm sân]
    B --> C[Chọn ngày]
    C --> D[Kiểm tra khung giờ trống]
    D --> E{Khung giờ khả dụng?}
    E -- Không --> C
    E -- Có --> F[Tạo lịch đặt]
    F --> G[Chờ xác nhận]
    G --> H[Admin xác nhận]
    H --> I[Sử dụng sân]
    I --> J[Hoàn thành]
    J --> K[Khách xác nhận sử dụng]
    K --> L[Đánh giá sân]
```

Backend kiểm tra sân, khung giờ, ngày đặt,
trạng thái hoạt động và lịch bảo dưỡng.

MongoDB sử dụng unique index có điều kiện
để hạn chế đặt trùng cùng sân, ngày và khung giờ.

Các trường hợp đồng thời phức tạp vẫn cần
được kiểm thử khi triển khai thực tế.

## 12. Thiết kế Website

Website được xây dựng bằng EJS, CSS và JavaScript.

Các trang chức năng:

1. Tổng quan.
2. Quản lý sân thể thao.
3. Quản lý khung giờ.
4. Quản lý lịch đặt sân.
5. Quản lý bảo dưỡng.
6. Đánh giá sân.
7. Hồ sơ cá nhân.

Giao diện sử dụng chung layout quản trị,
có thanh điều hướng và đường dẫn riêng
cho từng chức năng.

## 13. Thiết kế ứng dụng Android

Ứng dụng sử dụng React Native và Expo.

Các màn hình:

- LoginScreen.
- HomeScreen.
- CourtScreen.
- BookingScreen.
- BookingsScreen.
- ReviewScreen.
- ProfileScreen.

LoginScreen hỗ trợ cả đăng nhập và đăng ký.

Ứng dụng sử dụng Stack Navigation, Axios
và Expo SecureStore.

### Tính năng thiết bị

Sử dụng React Native Vibration để điện thoại rung
khi đặt sân hoặc cập nhật lịch đặt thành công.

## 14. Kiểm thử phần mềm

| Mã | Nội dung kiểm thử | Kết quả mong đợi |
|----|------------------|------------------|
| TC01 | Đăng nhập đúng | HTTP 200 |
| TC02 | Sai mật khẩu | HTTP 401 |
| TC03 | Không có token | HTTP 401 |
| TC04 | Khách tạo sân | HTTP 403 |
| TC05 | Admin tạo sân | HTTP 201 |
| TC06 | Cập nhật sân | HTTP 200 |
| TC07 | Xóa sân chưa liên kết | HTTP 200 |
| TC08 | Tạo khung giờ | HTTP 201 |
| TC09 | Đặt sân hợp lệ | HTTP 201 |
| TC10 | Đặt trùng lịch | HTTP 409 |
| TC11 | Hủy lịch | HTTP 200 |
| TC12 | Ngày không hợp lệ | HTTP 400 |
| TC13 | ID không tồn tại | HTTP 404 |
| TC14 | Tạo bảo dưỡng | HTTP 201 |
| TC15 | Đánh giá sân hợp lệ | HTTP 201 |
| TC16 | Cập nhật hồ sơ | HTTP 200 |
| TC17 | Mất kết nối mạng | Hiển thị lỗi và thử lại |
| TC18 | Đặt sân trên Mobile | Hiển thị thành công và rung |
| TC19 | Cài APK Android | Khởi động được ứng dụng |

Kết quả thực tế được xác nhận sau khi thực hiện
kiểm thử và thu thập ảnh minh chứng.

## 15. Triển khai hệ thống

Backend được triển khai bằng Render:

https://finalexam-0dtl.onrender.com

Cơ sở dữ liệu sử dụng MongoDB Atlas.

Ứng dụng Mobile kết nối REST API thông qua HTTPS.

Tệp APK được build bằng Expo EAS Build.

## 16. Đánh giá và hướng phát triển

Hệ thống hỗ trợ các nghiệp vụ quản lý và đặt
sân thể thao, đồng bộ dữ liệu giữa Website
và ứng dụng Android.

Hướng phát triển:

- Thanh toán trực tuyến.
- Thông báo nhắc lịch.
- Tìm sân bằng vị trí GPS.
- QR xác nhận sử dụng sân.
- Báo cáo doanh thu nâng cao.
- Quản lý ưu đãi khách hàng.

## 17. Kết luận

SPORT ARENA là dự án kết thúc môn NodeJS
và React Native theo chủ đề 31 – Sport Venue.

Dự án vận dụng kiến thức về REST API, MongoDB,
xác thực JWT, phân quyền, MVC và lập trình
ứng dụng di động đa nền tảng.

---

SPORT ARENA – SMART BOOKING SYSTEM

FINAL EXAM – TOPIC 31
