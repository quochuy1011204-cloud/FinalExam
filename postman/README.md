# KIỂM THỬ REST API – SPORT ARENA

## 1. Thông tin dự án

- Chủ đề 31: Sport Venue – Sân thể thao
- Backend: NodeJS, Express, MongoDB
- Xác thực: JWT Bearer Token
- Số endpoint: 32
- Số request Postman: 44

## 2. Base URL

Local:

```text
http://localhost:3000/api
```

Render:

```text
https://finalexam-0dtl.onrender.com/api
```

## 3. Hướng dẫn kiểm thử

Import file SportArena.postman_collection.json
vào ứng dụng Postman.

Tại Variables, nhập tài khoản admin và customer,
ngày đặt sân trong tương lai và lịch bảo dưỡng
không trùng với lịch đặt.

Token và ID được tự động lưu sau những request
đăng nhập và tạo dữ liệu thành công.

Sử dụng database và tài khoản thử nghiệm.
Không lưu mật khẩu thật hoặc token lên GitHub.

## 4. Các nhóm API

1. Xác thực và hồ sơ cá nhân.
2. Quản lý sân thể thao.
3. Quản lý khung giờ và bảng giá.
4. Đặt sân và quản lý lịch đặt.
5. Quản lý bảo dưỡng.
6. Hoàn thành và đánh giá sân.
7. Kiểm thử lỗi.
8. Xóa dữ liệu thử nghiệm.

## 5. Mã trạng thái HTTP

| HTTP | Ý nghĩa |
|-----|---------|
| 200 | Thành công |
| 201 | Tạo dữ liệu thành công |
| 400 | Dữ liệu không hợp lệ |
| 401 | Chưa xác thực hoặc sai thông tin đăng nhập |
| 403 | Không đủ quyền |
| 404 | Không tìm thấy dữ liệu |
| 409 | Xung đột dữ liệu hoặc trùng lịch |
| 429 | Quá nhiều yêu cầu |
| 500 | Lỗi máy chủ |

## 6. Lưu ý kiểm thử

- Kiểm tra lỗi 409 sau khi tạo lịch thành công,
  trước khi hủy lịch.
- Đánh giá sân chỉ thực hiện với lịch đã kết thúc,
  hoàn thành và được khách hàng xác nhận sử dụng.
- Các API xóa sân và khung giờ sử dụng ID riêng
  của dữ liệu chưa có lịch đặt hoặc liên kết.
- Không chạy toàn bộ Collection một cách tự động
  khi chưa điền đầy đủ biến kiểm thử.

## 7. Minh chứng

Chụp ảnh kết quả Postman thực tế và lưu trong
thư mục screenshots của dự án.
