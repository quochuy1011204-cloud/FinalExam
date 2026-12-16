# TÀI LIỆU PHÂN TÍCH & THIẾT KẾ HỆ THỐNG — SPORT VENUE (QUẢN LÝ & ĐẶT SÂN THỂ THAO)

## 1. Mô tả bài toán
- **Vấn đề thực tế:** Quản lý sân thể thao (bóng đá, cầu lông, tennis, pickleball) bằng sổ sách hoặc nhắn tin rời rạc dễ gây trùng lịch đặt sân, sai lệch khung giờ/bảng giá, khó kiểm soát lịch bảo trì và gây bất tiện cho người chơi khi tìm sân trống.
- **Đối tượng sử dụng:**
  - **Quản trị viên / Chủ sân (`admin`):** Quản lý danh sách sân, khung giờ, bảng giá, theo dõi và xử lý đơn đặt sân, lập lịch bảo dưỡng sân và xem thống kê doanh thu.
  - **Người chơi (`user`):** Tìm sân trống theo loại sân/ngày/khung giờ, đặt lịch, hủy lịch, xác nhận sử dụng sân và đánh giá chất lượng sân.
- **Lợi ích:** Đồng bộ dữ liệu tập trung giữa Website quản trị và Ứng dụng Android thông qua một hệ thống RESTful API dùng chung, giảm sai sót trùng lịch và tối ưu trải nghiệm đặt sân.

## 2. Phân quyền người dùng
| Vai trò | Website | Ứng dụng Android |
| :--- | :--- | :--- |
| **Admin (`admin`)** | Đăng nhập, xem Dashboard thống kê, CRUD sân thể thao & khung giờ/bảng giá, quản lý toàn bộ lượt đặt sân (duyệt/hủy/hoàn tất), CRUD lịch bảo dưỡng sân | Đăng nhập cùng tài khoản chung, xem danh sách đặt sân, cập nhật trạng thái lượt đặt |
| **Người chơi (`user`)** | Đăng ký/đăng nhập, xem danh sách sân và lịch đặt cá nhân | Đăng ký/đăng nhập, tìm sân trống, đặt sân, hủy lịch, xác nhận sử dụng sân (check-in), gửi đánh giá, cập nhật hồ sơ cá nhân |

## 3. Luồng hoạt động & Kiến trúc hệ thống
- **Kiến trúc:** `Website (Pug/HTML/CSS/JS)` & `Android (React Native + Expo)` $\leftrightarrow$ `REST API (NodeJS + Express - MVC)` $\leftrightarrow$ `MongoDB`.
- **Luồng dữ liệu điển hình:**
  1. Admin tạo thông tin sân, khung giờ và bảng giá trên Website $\rightarrow$ Backend lưu vào MongoDB.
  2. Người chơi mở Android, tìm sân trống theo ngày $\rightarrow$ Backend lọc bỏ các khung giờ đã đặt hoặc đang bảo dưỡng và trả về danh sách khả dụng.
  3. Người chơi đặt sân trên Android $\rightarrow$ Backend xác thực JWT, kiểm tra xung đột lịch, lưu vào `bookings` $\rightarrow$ Website của Admin hiển thị ngay đơn đặt mới để quản lý.

## 4. Tổ chức cơ sở dữ liệu (MongoDB)

### 4.1. Collection `users` (Tài khoản)
| Trường | Kiểu dữ liệu | Ràng buộc / Mô tả |
| :--- | :--- | :--- |
| `_id` | ObjectId | Khóa chính |
| `fullName` | String | Bắt buộc, họ tên người dùng |
| `email` | String | Bắt buộc, duy nhất (unique), lowercase |
| `password` | String | Bắt buộc, mật khẩu đã băm bằng `bcrypt` |
| `phone` | String | Số điện thoại liên hệ |
| `role` | String | Enum: `["user", "admin"]`, mặc định `"user"` |
| `avatar` | String | Đường dẫn ảnh đại diện (tùy chọn) |
| `createdAt` | Date | Tự động tạo |

### 4.2. Collection `venues` (Sân thể thao & Bảng giá)
| Trường | Kiểu dữ liệu | Ràng buộc / Mô tả |
| :--- | :--- | :--- |
| `_id` | ObjectId | Khóa chính |
| `name` | String | Bắt buộc, tên sân (VD: Sân Bóng Đá Mini A1) |
| `sportType` | String | Bắt buộc, Enum: `["football", "badminton", "tennis", "pickleball"]` |
| `location` | String | Bắt buộc, địa chỉ / khu vực sân |
| `pricePerHour` | Number | Bắt buộc, đơn giá theo giờ (VNĐ), `>= 0` |
| `timeSlots` | Array\<String\> | Danh sách khung giờ hoạt động (VD: `["07:00-08:30", "17:30-19:00"]`) |
| `description` | String | Mô tả tiện ích sân |
| `imageUrl` | String | Ảnh minh họa sân |
| `status` | String | Enum: `["active", "inactive"]`, mặc định `"active"` |
| `createdAt` | Date | Tự động tạo |

### 4.3. Collection `bookings` (Lượt đặt sân)
| Trường | Kiểu dữ liệu | Ràng buộc / Mô tả |
| :--- | :--- | :--- |
| `_id` | ObjectId | Khóa chính |
| `userId` | ObjectId (Ref `users`) | Bắt buộc, người đặt sân |
| `venueId` | ObjectId (Ref `venues`) | Bắt buộc, sân được đặt |
| `bookingDate` | String | Bắt buộc, định dạng `YYYY-MM-DD` |
| `timeSlot` | String | Bắt buộc, khung giờ đặt (VD: `"17:30-19:00"`) |
| `totalPrice` | Number | Bắt buộc, tổng tiền lượt đặt |
| `status` | String | Enum: `["pending", "confirmed", "checked_in", "completed", "cancelled"]` |
| `rating` | Number | Điểm đánh giá từ `1` đến `5` (khi hoàn thành) |
| `review` | String | Nội dung đánh giá của người chơi |
| `createdAt` | Date | Tự động tạo |

### 4.4. Collection `maintenances` (Lịch bảo dưỡng sân)
| Trường | Kiểu dữ liệu | Ràng buộc / Mô tả |
| :--- | :--- | :--- |
| `_id` | ObjectId | Khóa chính |
| `venueId` | ObjectId (Ref `venues`) | Bắt buộc, sân cần bảo dưỡng |
| `maintenanceDate` | String | Bắt buộc, định dạng `YYYY-MM-DD` |
| `timeSlot` | String | Bắt buộc, khung giờ bảo dưỡng (hoặc `"ALL_DAY"`) |
| `reason` | String | Bắt buộc, lý do bảo dưỡng (thay cỏ, sửa đèn, sơn vạch...) |
| `status` | String | Enum: `["scheduled", "in_progress", "completed"]` |
| `createdAt` | Date | Tự động tạo |

---

## 5. API Contract (18 Endpoints)
- **Base URL:** `http://localhost:3000/api` (hoặc URL deploy HTTPS)
- **Header xác thực:** `Authorization: Bearer <token>`
- **Mã lỗi chung:**
  - `400 Bad Request`: Thiếu trường bắt buộc hoặc định dạng dữ liệu sai.
  - `401 Unauthorized`: Thiếu token hoặc token hết hạn/không hợp lệ.
  - `403 Forbidden`: Không đủ quyền (truy cập dữ liệu của người khác hoặc API chỉ dành cho Admin).
  - `404 Not Found`: Không tìm thấy tài nguyên theo `id`.
  - `409 Conflict`: Trùng email đăng ký hoặc trùng khung giờ đã đặt/đang bảo dưỡng.

| STT | Method | Endpoint | Auth | Mô tả & Dữ liệu chính |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/api/auth/register` | Public | Body: `{ fullName, email, password, phone }` $\rightarrow$ `201` trả `{ user, token }` |
| 2 | `POST` | `/api/auth/login` | Public | Body: `{ email, password }` $\rightarrow$ `200` trả `{ user, token }` |
| 3 | `GET` | `/api/profile` | User/Admin | Trả thông tin hồ sơ người dùng đang đăng nhập (`200`) |
| 4 | `PUT` | `/api/profile` | User/Admin | Body: `{ fullName, phone, avatar }` $\rightarrow$ `200` cập nhật hồ sơ |
| 5 | `GET` | `/api/dashboard` | Admin | Trả `{ totalVenues, totalBookings, activeBookings, totalRevenue, recentBookings }` |
| 6 | `GET` | `/api/venues` | Public | Query: `?search=&sportType=&status=` $\rightarrow$ `200` danh sách sân |
| 7 | `GET` | `/api/venues/:id` | Public | Query: `?date=YYYY-MM-DD` $\rightarrow$ `200` chi tiết sân + trạng thái trống từng khung giờ |
| 8 | `POST` | `/api/venues` | Admin | Body: `{ name, sportType, location, pricePerHour, timeSlots, description }` $\rightarrow$ `201` |
| 9 | `PUT` | `/api/venues/:id` | Admin | Body: các trường cần sửa $\rightarrow$ `200` |
| 10 | `DELETE` | `/api/venues/:id` | Admin | Xóa sân theo ID $\rightarrow$ `200` |
| 11 | `GET` | `/api/bookings` | User/Admin | Query: `?status=&date=` (User chỉ lấy đơn của mình; Admin lấy tất cả) |
| 12 | `POST` | `/api/bookings` | User/Admin | Body: `{ venueId, bookingDate, timeSlot }` $\rightarrow$ kiểm tra trùng $\rightarrow$ `201` |
| 13 | `PUT` | `/api/bookings/:id` | Owner/Admin | Body: `{ status, rating, review }` (hủy, check-in, duyệt, đánh giá) $\rightarrow$ `200` |
| 14 | `DELETE` | `/api/bookings/:id` | Owner/Admin | Xóa lượt đặt $\rightarrow$ `200` |
| 15 | `GET` | `/api/maintenances` | User/Admin | Query: `?venueId=&date=` $\rightarrow$ `200` danh sách lịch bảo dưỡng |
| 16 | `POST` | `/api/maintenances` | Admin | Body: `{ venueId, maintenanceDate, timeSlot, reason }` $\rightarrow$ `201` |
| 17 | `PUT` | `/api/maintenances/:id` | Admin | Body: `{ status, reason, timeSlot }` $\rightarrow$ `200` |
| 18 | `DELETE` | `/api/maintenances/:id` | Admin | Xóa lịch bảo dưỡng $\rightarrow$ `200` |

---

## 6. Postman Collection (Import trực tiếp vào Postman)
Lưu đoạn JSON dưới đây thành file `SportVenue.postman_collection.json` hoặc import trực tiếp dạng Raw Text vào Postman:

```json
{
  "info": {
    "name": "SportVenue REST API",
    "schema": "[https://schema.getpostman.com/json/collection/v2.1.0/collection.json](https://schema.getpostman.com/json/collection/v2.1.0/collection.json)"
  },
  "variable": [
    { "key": "baseUrl", "value": "http://localhost:3000/api" },
    { "key": "token", "value": "" },
    { "key": "venueId", "value": "" },
    { "key": "bookingId", "value": "" },
    { "key": "maintenanceId", "value": "" }
  ],
  "item": [
    {
      "name": "1. Auth & Profile",
      "item": [
        {
          "name": "Register User",
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "url": "{{baseUrl}}/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"fullName\": \"Nguyen Van A\",\n  \"email\": \"player1@sportarena.com\",\n  \"password\": \"Player@123\",\n  \"phone\": \"0901234567\"\n}"
            }
          }
        },
        {
          "name": "Login (Admin / User)",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const res = pm.response.json();",
                  "if (res.token) pm.collectionVariables.set('token', res.token);"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@sportarena.com\",\n  \"password\": \"SportArena@Demo2026\"\n}"
            }
          }
        },
        {
          "name": "Get Profile",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/profile"
          }
        },
        {
          "name": "Update Profile",
          "request": {
            "method": "PUT",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/profile",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"fullName\": \"Admin SportArena\",\n  \"phone\": \"0988888888\"\n}"
            }
          }
        }
      ]
    },
    {
      "name": "2. Dashboard & Venues",
      "item": [
        {
          "name": "Get Dashboard Stats",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/dashboard"
          }
        },
        {
          "name": "Get All Venues",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/venues"
          }
        },
        {
          "name": "Create Venue (Admin)",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const res = pm.response.json();",
                  "const id = res._id || (res.data && res.data._id);",
                  "if (id) pm.collectionVariables.set('venueId', id);"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/venues",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Sân Bóng Đá 5 Người Số 1\",\n  \"sportType\": \"football\",\n  \"location\": \"Khu Thể Thao Trung Tâm\",\n  \"pricePerHour\": 300000,\n  \"timeSlots\": [\"07:00-08:30\", \"17:30-19:00\", \"19:00-20:30\"],\n  \"description\": \"Cỏ nhân tạo chuẩn FIFA, đèn LED ban đêm\"\n}"
            }
          }
        },
        {
          "name": "Get Venue Detail",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/venues/{{venueId}}?date=2026-12-20"
          }
        },
        {
          "name": "Update Venue",
          "request": {
            "method": "PUT",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/venues/{{venueId}}",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"pricePerHour\": 350000\n}"
            }
          }
        },
        {
          "name": "Delete Venue",
          "request": {
            "method": "DELETE",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/venues/{{venueId}}"
          }
        }
      ]
    },
    {
      "name": "3. Bookings",
      "item": [
        {
          "name": "Get Bookings",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/bookings"
          }
        },
        {
          "name": "Create Booking",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const res = pm.response.json();",
                  "const id = res._id || (res.data && res.data._id);",
                  "if (id) pm.collectionVariables.set('bookingId', id);"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/bookings",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"venueId\": \"{{venueId}}\",\n  \"bookingDate\": \"2026-12-20\",\n  \"timeSlot\": \"17:30-19:00\"\n}"
            }
          }
        },
        {
          "name": "Update Booking Status / Review",
          "request": {
            "method": "PUT",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/bookings/{{bookingId}}",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"status\": \"completed\",\n  \"rating\": 5,\n  \"review\": \"Sân đẹp, mặt cỏ êm\"\n}"
            }
          }
        },
        {
          "name": "Delete Booking",
          "request": {
            "method": "DELETE",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/bookings/{{bookingId}}"
          }
        }
      ]
    },
    {
      "name": "4. Maintenances",
      "item": [
        {
          "name": "Get Maintenances",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/maintenances"
          }
        },
        {
          "name": "Create Maintenance",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const res = pm.response.json();",
                  "const id = res._id || (res.data && res.data._id);",
                  "if (id) pm.collectionVariables.set('maintenanceId', id);"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/maintenances",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"venueId\": \"{{venueId}}\",\n  \"maintenanceDate\": \"2026-12-25\",\n  \"timeSlot\": \"07:00-08:30\",\n  \"reason\": \"Bảo dưỡng định kỳ hệ thống đèn chiếu sáng\"\n}"
            }
          }
        },
        {
          "name": "Update Maintenance",
          "request": {
            "method": "PUT",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{token}}" }
            ],
            "url": "{{baseUrl}}/maintenances/{{maintenanceId}}",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"status\": \"completed\"\n}"
            }
          }
        },
        {
          "name": "Delete Maintenance",
          "request": {
            "method": "DELETE",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/maintenances/{{maintenanceId}}"
          }
        }
      ]
    }
  ]
}